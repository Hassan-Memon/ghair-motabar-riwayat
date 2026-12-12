import {
  bookShortName,
  getScroll,
  hadithWebUrl,
  narrationPlainText,
  normalize,
  printableNarrationHtml,
  recordOpened,
  saveScroll,
  tokenize,
  toggleBookmark,
  type Block,
} from '@tehqeqat/core';
import * as Clipboard from 'expo-clipboard';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, Share, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { canPrint, printHtml } from '@/features/print/print';
import { useScreenShortcut } from '@/features/shortcuts/shortcuts';
import { openExternal } from '@/lib/open-external';
import { Accordion } from '@/components/hadith/accordion';
import { HAS_HUKM_LABEL, HadithCard, type HadithCardItem } from '@/components/hadith/hadith-card';
import { RichText } from '@/components/hadith/rich-text';
import { AppText, Badge, Button, Card, Chip, Group, IconButton, ListRow, ScreenScroll, SectionTitle } from '@/components/ui/primitives';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states';
import { useChapterNames, useHadith, useInvalidateUser, useIsBookmarked, useNeighbours } from '@/hooks/queries';
import { formatDate } from '@/i18n';
import { useColors, useDb, useSettings, useT } from '@/providers/app-providers';
import { fontFamily, space, typeScale } from '@/theme/tokens';
import { useTypography } from '@/theme/typography';
import { TEXT_SCALE_MAX, TEXT_SCALE_MIN } from '@tehqeqat/core';

const plain = (blocks: readonly Block[]) => blocks.map((b) => b.runs.map((r) => r.text).join('')).join('\n');

export default function HadithScreen() {
  // `resume`: opened from «continue reading», so return to where the reader left off.
  const { slug, q, resume } = useLocalSearchParams<{ slug: string; q?: string; resume?: string }>();
  const { t, lang } = useT();
  const { colors } = useColors();
  const { user } = useDb();
  const { settings, update } = useSettings();
  const hadith = useHadith(slug);
  const neighbours = useNeighbours(slug);
  const bookmarked = useIsBookmarked(slug);
  const chapterNames = useChapterNames();
  const invalidateUser = useInvalidateUser();
  const tokens = useMemo(() => (q ? tokenize(q) : []), [q]);

  useEffect(() => {
    if (hadith.data) void recordOpened(user, slug).then(invalidateUser);
  }, [hadith.data, user, slug, invalidateUser]);

  // Reading position: the scroll offset, saved shortly after scrolling stops and flushed when
  // the reader leaves (Back, or previous / next, which reuses this screen with a new slug).
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const pending = useRef<{ slug: string; offset: number; timer: ReturnType<typeof setTimeout> } | null>(null);
  const flush = () => {
    const p = pending.current;
    if (!p) return;
    clearTimeout(p.timer);
    pending.current = null;
    void saveScroll(user, p.slug, p.offset);
  };
  useEffect(() => flush, [slug, user]); // eslint-disable-line react-hooks/exhaustive-deps
  const restored = useRef(resume !== '1');
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!restored.current) return;
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = { slug, offset: e.nativeEvent.contentOffset.y, timer: setTimeout(flush, 600) };
  };
  // Restore once the page has stopped growing (fonts, the open section), so the offset lands on
  // the same text: each layout or size change restarts a short wait.
  const viewport = useRef(0);
  const content = useRef(0);
  const restoreTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(restoreTimer.current), []);
  const scheduleRestore = () => {
    if (restored.current || viewport.current === 0 || content.current === 0) return;
    clearTimeout(restoreTimer.current);
    restoreTimer.current = setTimeout(() => {
      restored.current = true;
      void getScroll(user, slug).then((offset) => {
        const max = Math.max(0, content.current - viewport.current);
        if (offset > 0) scrollRef.current?.scrollTo({ y: Math.min(offset, max), animated: false });
      });
    }, 350);
  };
  const onContentSizeChange = (_w: number, height: number) => {
    content.current = height;
    scheduleRestore();
  };

  const openSections = useMemo(() => {
    const secs = hadith.data?.sectionBlocks ?? [];
    if (tokens.length === 0) return secs.map((_, i) => i === 0);
    const matched = secs.map((s) => {
      const text = normalize(`${s.heading}\n${plain(s.blocks)}`);
      return tokens.some((tok) => text.includes(tok));
    });
    return matched.some(Boolean) ? matched : secs.map((_, i) => i === 0);
  }, [hadith.data, tokens]);

  // Which sections are open: as above on arrival, then the reader's (one tap, «صرف عنوانات» or
  // «مکمل تحقیق», or a line of the contents). The last index is the references.
  const [chosen, setChosen] = useState<{ slug: string; open: boolean[] } | null>(null);
  const sectionCount = (hadith.data?.sectionBlocks.length ?? 0) + 1;
  const open = chosen?.slug === slug ? chosen.open : [...openSections, false];
  const setOpenAt = (i: number, value: boolean) => {
    const next = Array.from({ length: sectionCount }, (_, k) => open[k] ?? false);
    next[i] = value;
    setChosen({ slug, open: next });
  };
  const setAll = (value: boolean) => setChosen({ slug, open: Array.from({ length: sectionCount }, () => value) });

  // Where the sections sit, for the contents list: the group's offset in the page plus each
  // section's offset in the group.
  const groupY = useRef(0);
  const sectionY = useRef<number[]>([]);
  const relatedY = useRef(0);
  const scrollToY = (y: number) => scrollRef.current?.scrollTo({ y: Math.max(0, y - space.sm), animated: true });
  const goToSection = (i: number) => {
    setOpenAt(i, true);
    // After the section has opened and laid out.
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToY(groupY.current + (sectionY.current[i] ?? 0))));
  };

  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const { urdu: urduFace } = useTypography();
  const rulingLineOf = (blocks: readonly Block[]) => {
    const ruling = plain(blocks).trim();
    return ruling ? (HAS_HUKM_LABEL.test(ruling) ? ruling : `${t('hadith.hukmPrefix')} ${ruling}`) : null;
  };

  const share = () => {
    const h = hadith.data;
    if (!h) return;
    const url = hadithWebUrl(h.slug);
    // Title, ruling and book as the website gives them, then the link.
    const rulingLine = rulingLineOf(h.hukmBlocks);
    const message = [h.title, rulingLine, `${h.book}\n${url}`].filter(Boolean).join('\n\n');
    void Share.share({ message, url, title: h.title });
  };

  const toggle = async () => {
    await toggleBookmark(user, slug);
    await invalidateUser();
  };

  const scaleBy = (d: number) => {
    const next = Math.round(Math.min(TEXT_SCALE_MAX, Math.max(TEXT_SCALE_MIN, settings.textScale + d)) * 10) / 10;
    update('textScale', next);
  };

  const h = hadith.data;
  const pdfLabel =
    h?.pdf_page_start == null
      ? null
      : h.pdf_page_end != null && h.pdf_page_end !== h.pdf_page_start
        ? t('hadith.pdfPages', { start: h.pdf_page_start, end: h.pdf_page_end })
        : t('hadith.pdfPage', { page: h.pdf_page_start });
  // Browsers open a PDF at `#page=`; phone PDF viewers open it at the start.
  const openPdf = h?.pdf_url ? () => openExternal(`${h.pdf_url}#page=${h.pdf_page_start ?? 1}`) : undefined;
  // As the website shows under the title: who reviewed the research, and when it was published.
  const credits = h
    ? [t('hadith.reviewedBy'), ...(h.authored_at ? [t('hadith.published', { date: formatDate(lang, h.authored_at) })] : [])]
    : [];
  const printable = () =>
    h
      ? {
          titleBlocks: h.titleBlocks,
          ruling: rulingLineOf(h.hukmBlocks),
          book: h.book,
          chapter: h.chapter ? (chapterNames.data?.[h.chapter] ?? h.chapter) : null,
          pdfLabel,
          sections: h.sectionBlocks,
          referencesHeading: t('hadith.references'),
          referenceBlocks: h.referenceBlocks,
          url: hadithWebUrl(h.slug),
          credits,
        }
      : null;
  // Desktop and browser: a clean copy of the narration on paper (Ctrl+P on this screen).
  const print =
    canPrint && h
      ? () =>
          printHtml(
            printableNarrationHtml(printable()!, {
              urdu: urduFace === 'jameel' ? fontFamily.jameel : fontFamily.mehr,
              arabic: fontFamily.arabic,
            }),
          )
      : undefined;
  // «کاپی»: the whole research as text, as the website's copy button gives it.
  const copy = async () => {
    const n = printable();
    if (!n) return;
    await Clipboard.setStringAsync(narrationPlainText(n));
    setCopied(true);
  };
  useScreenShortcut('p', print);
  useScreenShortcut('b', h ? () => void toggle() : undefined);
  const goTo = (item: HadithCardItem) => router.replace({ pathname: '/hadith/[slug]', params: { slug: item.slug } });
  const onFootnote = (id: string, label: string) =>
    router.push({ pathname: '/footnote', params: { slug, id, label } });

  return (
    <>
      <Stack.Screen
        options={{
          title: h?.type ?? '',
          headerRight: () =>
            h ? (
              <View style={styles.headerActions}>
                <IconButton
                  icon={
                    bookmarked.data
                      ? { ios: 'bookmark.fill', android: 'bookmark', web: 'bookmark' }
                      : { ios: 'bookmark', android: 'bookmark_border', web: 'bookmark_border' }
                  }
                  label={bookmarked.data ? t('hadith.bookmarked') : t('hadith.bookmark')}
                  active={bookmarked.data}
                  onPress={() => void toggle()}
                />
                <IconButton
                  icon={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
                  label={t('hadith.share')}
                  onPress={share}
                />
                {print ? (
                  <IconButton icon={{ ios: 'printer', android: 'print', web: 'print' }} label={t('hadith.print')} onPress={print} />
                ) : null}
              </View>
            ) : null,
        }}
      />
      {hadith.isPending ? (
        <ListSkeleton rows={3} />
      ) : hadith.error ? (
        <ErrorState onRetry={() => void hadith.refetch()} />
      ) : !h ? (
        <EmptyState icon={{ ios: 'doc.questionmark', android: 'help', web: 'help' }} title={t('hadith.notFound')} />
      ) : (
        <ScreenScroll
          ref={scrollRef}
          onScroll={onScroll}
          scrollEventThrottle={250}
          onLayout={(e) => {
            viewport.current = e.nativeEvent.layout.height;
            scheduleRestore();
          }}
          onContentSizeChange={onContentSizeChange}>
          <RichText blocks={h.titleBlocks} tokens={tokens} size={typeScale.title + 2} />
          {/* The website's breadcrumb: part, section, chapter, PDF page. */}
          <View style={styles.badges}>
            <Badge
              label={bookShortName(h.book) ?? h.book}
              onPress={() => router.push({ pathname: '/books/[book]', params: { book: h.book } })}
            />
            {h.type ? <Badge label={h.type} /> : null}
            {h.chapter ? (
              <Badge
                label={chapterNames.data?.[h.chapter] ?? h.chapter}
                onPress={() => router.push({ pathname: '/chapters/[slug]', params: { slug: h.chapter! } })}
              />
            ) : null}
            {pdfLabel ? <Badge label={pdfLabel} onPress={openPdf} /> : null}
          </View>
          <View style={styles.credits}>
            {credits.map((c) => (
              <AppText key={c} variant="caption" color="textSecondary">
                {c}
              </AppText>
            ))}
          </View>

          {h.hukmBlocks.length > 0 ? (
            // The ruling stands apart from the research: a bar of the primary colour on its start edge.
            <Card style={{ borderStartWidth: 3, borderStartColor: colors.primary }}>
              <AppText variant="caption" color="primary" weight="bold">
                {t('hadith.hukm')}
              </AppText>
              <RichText blocks={h.hukmBlocks} tokens={tokens} onFootnote={onFootnote} />
            </Card>
          ) : null}

          <View style={styles.badges}>
            <Chip label={t('hadith.headingsOnly')} onPress={() => setAll(false)} />
            <Chip label={t('hadith.fullResearch')} onPress={() => setAll(true)} />
            <Chip label={copied ? t('hadith.copied') : t('hadith.copy')} selected={copied} onPress={() => void copy()} />
          </View>

          {h.sectionBlocks.length > 1 ? (
            <Accordion title={t('hadith.contents')}>
              <View>
                {h.sectionBlocks.map((s, i) => (
                  <ListRow key={i} label={s.heading || t('hadith.section', { n: i + 1 })} onPress={() => goToSection(i)} />
                ))}
                {h.referenceBlocks.length > 0 ? (
                  <ListRow label={t('hadith.references')} onPress={() => goToSection(h.sectionBlocks.length)} />
                ) : null}
                {h.relatedTitles.length > 0 ? (
                  <ListRow label={t('hadith.related')} onPress={() => scrollToY(relatedY.current)} last />
                ) : null}
              </View>
            </Accordion>
          ) : null}

          {/* One group, sections divided by hairlines, not a card each. */}
          <View onLayout={(e) => (groupY.current = e.nativeEvent.layout.y)}>
            <Group>
              {h.sectionBlocks.map((s, i) => (
                <Accordion
                  key={`${slug}-${i}`}
                  grouped
                  first={i === 0}
                  urduTitle={s.heading || undefined}
                  title={s.heading ? undefined : t('hadith.section', { n: i + 1 })}
                  open={open[i] ?? false}
                  onToggle={(v) => setOpenAt(i, v)}
                  onLayout={(e) => (sectionY.current[i] = e.nativeEvent.layout.y)}>
                  <RichText blocks={s.blocks} tokens={tokens} onFootnote={onFootnote} />
                </Accordion>
              ))}
              {h.referenceBlocks.length > 0 ? (
                <Accordion
                  grouped
                  first={h.sectionBlocks.length === 0}
                  title={t('hadith.references')}
                  open={open[h.sectionBlocks.length] ?? false}
                  onToggle={(v) => setOpenAt(h.sectionBlocks.length, v)}
                  onLayout={(e) => (sectionY.current[h.sectionBlocks.length] = e.nativeEvent.layout.y)}>
                  <RichText blocks={h.referenceBlocks} size={16} />
                </Accordion>
              ) : null}
            </Group>
          </View>

          <View style={styles.tools}>
            <AppText variant="caption" color="textSecondary">
              {t('hadith.textSize')}
            </AppText>
            <Chip label="−" onPress={() => scaleBy(-0.1)} />
            <Chip label="+" onPress={() => scaleBy(0.1)} />
          </View>

          {h.narrators.length > 0 ? (
            <>
              <SectionTitle>{t('hadith.narrators')}</SectionTitle>
              <View style={styles.badges}>
                {h.narrators.map((n) => (
                  <Chip
                    key={n.slug}
                    label={n.name}
                    onPress={() => router.push({ pathname: '/narrators/[slug]', params: { slug: n.slug } })}
                  />
                ))}
              </View>
            </>
          ) : null}

          {h.relatedTitles.length > 0 ? (
            <>
              <View onLayout={(e) => (relatedY.current = e.nativeEvent.layout.y)}>
                <SectionTitle>{t('hadith.related')}</SectionTitle>
              </View>
              {h.relatedTitles.map((r) => (
                <HadithCard key={r.slug} item={r} chapterName={r.chapter ? chapterNames.data?.[r.chapter] : undefined} />
              ))}
            </>
          ) : null}

          {neighbours.data?.prev || neighbours.data?.next ? (
            <View style={styles.neighbours}>
              {/* In a right-to-left row the first item sits on the right: previous right, next left. */}
              {[
                { item: neighbours.data.prev, label: t('hadith.prev') },
                { item: neighbours.data.next, label: t('hadith.next') },
              ].map(({ item, label }) =>
                item ? (
                  <Card key={label} style={styles.neighbour} onPress={() => goTo(item)} accessibilityLabel={`${label}: ${item.title}`}>
                    <AppText variant="caption" color="primary" weight="bold">
                      {label}
                    </AppText>
                    <AppText variant="caption" color="textSecondary" numberOfLines={2}>
                      {item.title}
                    </AppText>
                  </Card>
                ) : (
                  <View key={label} style={[styles.neighbour, { backgroundColor: colors.background }]} />
                ),
              )}
            </View>
          ) : null}

          <Button
            label={t('hadith.openWebsite')}
            kind="soft"
            icon={{ ios: 'safari', android: 'open_in_new', web: 'open_in_new' }}
            onPress={() => openExternal(hadithWebUrl(h.slug))}
          />
        </ScreenScroll>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row', gap: space.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  credits: { gap: space.xxs },
  tools: { flexDirection: 'row', alignItems: 'center', gap: space.sm, justifyContent: 'center' },
  neighbours: { flexDirection: 'row', gap: space.sm },
  neighbour: { flex: 1, gap: space.xs },
});
