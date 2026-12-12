import {
  getScroll,
  hadithWebUrl,
  normalize,
  printableNarrationHtml,
  recordOpened,
  saveScroll,
  tokenize,
  toggleBookmark,
  type Block,
} from '@tehqeqat/core';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { canPrint, printHtml } from '@/features/print/print';
import { useScreenShortcut } from '@/features/shortcuts/shortcuts';
import { openExternal } from '@/lib/open-external';
import { Accordion } from '@/components/hadith/accordion';
import { HAS_HUKM_LABEL, HadithCard, type HadithCardItem } from '@/components/hadith/hadith-card';
import { RichText } from '@/components/hadith/rich-text';
import { AppText, Badge, Button, Card, Chip, IconButton, ScreenScroll, SectionTitle } from '@/components/ui/primitives';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states';
import { useChapterNames, useHadith, useInvalidateUser, useIsBookmarked, useNeighbours } from '@/hooks/queries';
import { useColors, useDb, useSettings, useT } from '@/providers/app-providers';
import { fontFamily, space, typeScale } from '@/theme/tokens';
import { useTypography } from '@/theme/typography';
import { TEXT_SCALE_MAX, TEXT_SCALE_MIN } from '@tehqeqat/core';

const plain = (blocks: readonly Block[]) => blocks.map((b) => b.runs.map((r) => r.text).join('')).join('\n');

export default function HadithScreen() {
  // `resume`: opened from «continue reading», so return to where the reader left off.
  const { slug, q, resume } = useLocalSearchParams<{ slug: string; q?: string; resume?: string }>();
  const { t } = useT();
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
  // Desktop and browser: a clean copy of the narration on paper (Ctrl+P on this screen).
  const print =
    canPrint && h
      ? () =>
          printHtml(
            printableNarrationHtml(
              {
                titleBlocks: h.titleBlocks,
                ruling: rulingLineOf(h.hukmBlocks),
                book: h.book,
                chapter: h.chapter ? (chapterNames.data?.[h.chapter] ?? h.chapter) : null,
                pdfLabel,
                sections: h.sectionBlocks,
                referencesHeading: t('hadith.references'),
                referenceBlocks: h.referenceBlocks,
                url: hadithWebUrl(h.slug),
              },
              { urdu: urduFace === 'jameel' ? fontFamily.jameel : fontFamily.mehr, arabic: fontFamily.arabic },
            ),
          )
      : undefined;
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
          <View style={styles.badges}>
            <Pressable onPress={() => router.push({ pathname: '/books/[book]', params: { book: h.book } })} accessibilityRole="link">
              <Badge label={h.book} />
            </Pressable>
            {h.chapter ? (
              <Pressable
                onPress={() => router.push({ pathname: '/chapters/[slug]', params: { slug: h.chapter! } })}
                accessibilityRole="link">
                <Badge label={chapterNames.data?.[h.chapter] ?? h.chapter} />
              </Pressable>
            ) : null}
            {pdfLabel ? (
              openPdf ? (
                <Pressable onPress={openPdf} accessibilityRole="link">
                  <Badge label={pdfLabel} />
                </Pressable>
              ) : (
                <Badge label={pdfLabel} />
              )
            ) : null}
          </View>

          {h.hukmBlocks.length > 0 ? (
            <Card>
              <AppText variant="caption" color="primary" weight="bold">
                {t('hadith.hukm')}
              </AppText>
              <RichText blocks={h.hukmBlocks} tokens={tokens} onFootnote={onFootnote} />
            </Card>
          ) : null}

          {h.sectionBlocks.map((s, i) => (
            <Accordion
              key={`${slug}-${i}`}
              urduTitle={s.heading || undefined}
              title={s.heading ? undefined : t('hadith.section', { n: i + 1 })}
              initiallyOpen={openSections[i]}>
              <RichText blocks={s.blocks} tokens={tokens} onFootnote={onFootnote} />
            </Accordion>
          ))}

          {h.referenceBlocks.length > 0 ? (
            <Accordion title={t('hadith.references')}>
              <RichText blocks={h.referenceBlocks} size={16} />
            </Accordion>
          ) : null}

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
              <SectionTitle>{t('hadith.related')}</SectionTitle>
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
  tools: { flexDirection: 'row', alignItems: 'center', gap: space.sm, justifyContent: 'center' },
  neighbours: { flexDirection: 'row', gap: space.sm },
  neighbour: { flex: 1, gap: space.xs },
});
