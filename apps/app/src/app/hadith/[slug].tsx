import {
  bookShortName,
  getScroll,
  hadithWebUrl,
  narrationPlainText,
  printableNarrationHtml,
  recordOpened,
  saveScroll,
  tokenize,
  toggleBookmark,
  type Block,
} from '@tehqeqat/core';
import * as Clipboard from 'expo-clipboard';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { startTransition, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { takeJump } from '@/features/reader/jump';
import { canPrint, printHtml } from '@/features/print/print';
import { useScreenShortcut } from '@/features/shortcuts/shortcuts';
import { openExternal } from '@/lib/open-external';
import { HAS_HUKM_LABEL, HadithCard, type HadithCardItem } from '@/components/hadith/hadith-card';
import { RichText } from '@/components/hadith/rich-text';
import { isLabelledRuling } from '@/components/hadith/ruling-tag';
import { AppText, Badge, Button, Icon, IconButton, ListRow, UrduText, type IconName } from '@/components/ui/primitives';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states';
import { useChapterNames, useHadith, useInvalidateUser, useIsBookmarked, useNeighbours, useNotes } from '@/hooks/queries';
import { formatDate, formatNumber } from '@/i18n';
import { useColors, useDb, useT } from '@/providers/app-providers';
import { fontFamily, maxContentWidth, radius, rulingColor, smoothCorners, space, typeScale } from '@/theme/tokens';
import { useTypography } from '@/theme/typography';

const plain = (blocks: readonly Block[]) => blocks.map((b) => b.runs.map((r) => r.text).join('')).join('\n');

type ReaderTab = 'text' | 'narrators' | 'references' | 'related';
const TABS_HEIGHT = 52;

export default function HadithScreen() {
  // `resume`: opened from «continue reading», so return to where the reader left off.
  const { slug, q, resume } = useLocalSearchParams<{ slug: string; q?: string; resume?: string }>();
  const { t, lang } = useT();
  const { colors } = useColors();
  const { user } = useDb();
  const hadith = useHadith(slug);
  const neighbours = useNeighbours(slug);
  const bookmarked = useIsBookmarked(slug);
  const chapterNames = useChapterNames();
  const invalidateUser = useInvalidateUser();
  const notes = useNotes();
  const hasNote = !!notes.data?.some((n) => n.slug === slug);
  const tokens = useMemo(() => (q ? tokenize(q) : []), [q]);

  useEffect(() => {
    if (hadith.data) void recordOpened(user, slug).then(invalidateUser);
  }, [hadith.data, user, slug, invalidateUser]);

  // Which part is shown: per narration, so previous / next starts at the research again.
  const [picked, setPicked] = useState<{ slug: string; tab: ReaderTab }>({ slug, tab: 'text' });
  const tab = picked.slug === slug ? picked.tab : 'text';
  // The first section paints at once; the rest of a long study follows without holding the screen.
  const [full, setFull] = useState<string | null>(null);
  useEffect(() => {
    if (!hadith.data) return;
    const id = setTimeout(() => startTransition(() => setFull(slug)), 50);
    return () => clearTimeout(id);
  }, [hadith.data, slug]);
  const whole = full === slug;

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
  const progress = useSharedValue(0);
  const offset = useRef(0);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    offset.current = contentOffset.y;
    progress.set(Math.min(1, Math.max(0, contentOffset.y / Math.max(1, contentSize.height - layoutMeasurement.height))));
    // The place kept is a place in the research, not in the other tabs' lists.
    if (!restored.current || tab !== 'text') return;
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = { slug, offset: contentOffset.y, timer: setTimeout(flush, 600) };
  };
  // Restore once the page has stopped growing (fonts, the open section), so the offset lands on
  // the same text: each layout or size change restarts a short wait.
  const viewport = useRef(0);
  const content = useRef(0);
  const restoreTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(restoreTimer.current), []);
  const scheduleRestore = () => {
    if (restored.current || !whole || viewport.current === 0 || content.current === 0) return;
    clearTimeout(restoreTimer.current);
    restoreTimer.current = setTimeout(() => {
      restored.current = true;
      void getScroll(user, slug).then((saved) => {
        const max = Math.max(0, content.current - viewport.current);
        if (saved > 0) scrollRef.current?.scrollTo({ y: Math.min(saved, max), animated: false });
      });
    }, 350);
  };
  const onContentSizeChange = (_w: number, height: number) => {
    content.current = height;
    scheduleRestore();
  };

  // A short study is whole on its first layout and does not grow again.
  useEffect(scheduleRestore, [whole]); // eslint-disable-line react-hooks/exhaustive-deps

  // Where the sections sit, for the contents sheet: the body's offset in the page plus each
  // section's offset in the body.
  const bodyY = useRef(0);
  const sectionY = useRef<number[]>([]);
  const show = (next: ReaderTab) => {
    setPicked({ slug, tab: next });
    // Past the title already: start the new part at its top, under the tabs.
    const top = bodyY.current - TABS_HEIGHT;
    if (offset.current > top) scrollRef.current?.scrollTo({ y: top, animated: false });
  };
  // Back from the contents sheet with a heading chosen: go there once the research is laid out
  // again (the browser unlays a screen while another covers it).
  useFocusEffect(
    useCallback(() => {
      const section = takeJump(slug);
      if (section === null) return undefined;
      setPicked({ slug, tab: 'text' });
      setFull(slug);
      const id = setTimeout(() => {
        scrollRef.current?.scrollTo({ y: Math.max(0, bodyY.current + (sectionY.current[section] ?? 0) - TABS_HEIGHT), animated: true });
      }, 300);
      return () => clearTimeout(id);
    }, [slug]),
  );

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

  // Saving opens the folders; the narration is already saved by then.
  const save = async () => {
    if (!bookmarked.data) await toggle();
    router.push({ pathname: '/save', params: { slug } });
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

  const parts: { value: ReaderTab; label: string; count?: number }[] = h
    ? [
        { value: 'text' as const, label: t('reader.research') },
        { value: 'narrators' as const, label: t('reader.narrators'), count: h.narrators.length },
        { value: 'references' as const, label: t('reader.references'), count: h.referenceBlocks.length },
        { value: 'related' as const, label: t('reader.related'), count: h.relatedTitles.length },
      ].filter((p) => p.count !== 0)
    : [];

  return (
    <>
      <Stack.Screen
        options={{
          title: h ? (bookShortName(h.book) ?? '') : '',
          headerRight: () =>
            h ? (
              <View style={styles.headerActions}>
                <IconButton
                  icon={
                    copied
                      ? { ios: 'checkmark', android: 'check', web: 'check' }
                      : { ios: 'doc.on.doc', android: 'content_copy', web: 'content_copy' }
                  }
                  label={copied ? t('hadith.copied') : t('hadith.copy')}
                  onPress={() => void copy()}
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
        <View style={[styles.flex, { backgroundColor: colors.background }]}>
          <ScrollView
            ref={scrollRef}
            stickyHeaderIndices={[1]}
            onScroll={onScroll}
            scrollEventThrottle={32}
            onLayout={(e) => {
              viewport.current = e.nativeEvent.layout.height;
              scheduleRestore();
            }}
            onContentSizeChange={onContentSizeChange}>
            <View style={styles.page}>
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
              <RichText blocks={h.titleBlocks} tokens={tokens} size={typeScale.headline - 2} />
              {h.hukmBlocks.length > 0 || isLabelledRuling(h.ruling_category) ? (
                <View style={[styles.verdict, { backgroundColor: `${colors[rulingColor(h.ruling_category)]}17` }]}>
                  <View style={styles.verdictHead}>
                    <View style={[styles.dot, { backgroundColor: colors[rulingColor(h.ruling_category)] }]} />
                    <AppText color={rulingColor(h.ruling_category)} style={styles.flex} accessibilityRole="header">
                      {isLabelledRuling(h.ruling_category) ? t(`ruling.${h.ruling_category}`) : t('hadith.hukm')}
                    </AppText>
                  </View>
                  <RichText blocks={h.hukmBlocks} tokens={tokens} onFootnote={onFootnote} />
                </View>
              ) : null}
            </View>

            <View style={{ backgroundColor: colors.background }}>
              <View style={[styles.tabs, { borderBottomColor: colors.separator }]} accessibilityRole="tablist">
                {parts.map((p) => {
                  const on = p.value === tab;
                  return (
                    <Pressable
                      key={p.value}
                      onPress={() => show(p.value)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: on }}
                      style={[styles.tab, { borderBottomColor: on ? colors.primary : 'transparent' }]}>
                      <AppText variant="caption" color={on ? 'primary' : 'textSecondary'} numberOfLines={1}>
                        {p.label}
                        {p.count && p.value !== 'references' ? ` ${formatNumber(lang, p.count)}` : ''}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.body} onLayout={(e) => (bodyY.current = e.nativeEvent.layout.y)}>
              {tab === 'text' ? (
                <>
                  {(whole ? h.sectionBlocks : h.sectionBlocks.slice(0, 1)).map((s, i) => (
                    <View key={`${slug}-${i}`} style={styles.section} onLayout={(e) => (sectionY.current[i] = e.nativeEvent.layout.y)}>
                      {s.heading ? (
                        <UrduText scaled size="title" color="primary" accessibilityRole="header">
                          {s.heading}
                        </UrduText>
                      ) : null}
                      <RichText blocks={s.blocks} tokens={tokens} onFootnote={onFootnote} />
                    </View>
                  ))}
                  {whole ? (
                    <>
                      <View>
                        {credits.map((c) => (
                          <AppText key={c} variant="caption" color="textSecondary">
                            {c}
                          </AppText>
                        ))}
                      </View>
                      <View style={styles.neighbours}>
                        {/* In a right-to-left row the first item sits on the right: previous right, next left. */}
                        {[
                          { item: neighbours.data?.prev, label: t('hadith.prev') },
                          { item: neighbours.data?.next, label: t('hadith.next') },
                        ].map(({ item, label }) =>
                          item ? (
                            <Pressable
                              key={label}
                              onPress={() => goTo(item)}
                              accessibilityRole="button"
                              accessibilityLabel={`${label}: ${item.title}`}
                              style={({ pressed }) => [styles.neighbour, { backgroundColor: pressed ? colors.surfaceSunken : colors.surface }]}>
                              <AppText variant="caption" color="primary">
                                {label}
                              </AppText>
                              <AppText variant="caption" color="textSecondary" numberOfLines={2}>
                                {item.title}
                              </AppText>
                            </Pressable>
                          ) : (
                            <View key={label} style={styles.flex} />
                          ),
                        )}
                      </View>
                      <Button
                        label={t('hadith.openWebsite')}
                        kind="soft"
                        icon={{ ios: 'safari', android: 'open_in_new', web: 'open_in_new' }}
                        onPress={() => openExternal(hadithWebUrl(h.slug))}
                      />
                    </>
                  ) : null}
                </>
              ) : tab === 'narrators' ? (
                <View>
                  {h.narrators.map((n, i) => (
                    <ListRow
                      key={`${n.slug}-${i}`}
                      icon={{ ios: 'person', android: 'person', web: 'person' }}
                      label={n.name}
                      detail={n.arabic_name ?? undefined}
                      last={i === h.narrators.length - 1}
                      onPress={() => router.push({ pathname: '/narrators/[slug]', params: { slug: n.slug } })}
                    />
                  ))}
                </View>
              ) : tab === 'references' ? (
                <RichText blocks={h.referenceBlocks} size={typeScale.body} />
              ) : (
                <View>
                  {h.relatedTitles.map((r) => (
                    <HadithCard key={r.slug} item={r} chapterName={r.chapter ? chapterNames.data?.[r.chapter] : undefined} />
                  ))}
                </View>
              )}
            </View>
          </ScrollView>

          <ReaderBar
            progress={progress}
            actions={[
              {
                key: 'contents',
                icon: { ios: 'list.bullet', android: 'toc', web: 'toc' },
                label: t('reader.contents'),
                onPress: () => router.push({ pathname: '/contents', params: { slug } }),
              },
              {
                key: 'text',
                icon: { ios: 'textformat.size', android: 'format_size', web: 'format_size' },
                label: t('reader.text'),
                onPress: () => router.push('/text-options'),
              },
              {
                key: 'save',
                icon: bookmarked.data
                  ? { ios: 'bookmark.fill', android: 'bookmark', web: 'bookmark' }
                  : { ios: 'bookmark', android: 'bookmark_border', web: 'bookmark_border' },
                label: bookmarked.data ? t('reader.saved') : t('reader.save'),
                on: !!bookmarked.data,
                onPress: () => void save(),
              },
              {
                key: 'note',
                icon: { ios: 'note.text', android: 'edit_note', web: 'edit_note' },
                label: t('reader.note'),
                on: hasNote,
                onPress: () => router.push({ pathname: '/note', params: { slug } }),
              },
              { key: 'share', icon: { ios: 'square.and.arrow.up', android: 'share', web: 'share' }, label: t('reader.share'), onPress: share },
            ]}
          />
        </View>
      )}
    </>
  );
}

type BarAction = { key: string; icon: IconName; label: string; on?: boolean; onPress: () => void };

/** The reader's tools under the thumb, with how far the reader has come along the top edge. */
function ReaderBar({ actions, progress }: { actions: BarAction[]; progress: SharedValue<number> }) {
  const { t } = useT();
  const { colors } = useColors();
  const insets = useSafeAreaInsets();
  const line = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.get() }] }));
  return (
    <View
      accessibilityRole="toolbar"
      accessibilityLabel={t('reader.tools')}
      style={[styles.bar, { backgroundColor: colors.background, borderTopColor: colors.separator, paddingBottom: insets.bottom + space.xxs }]}>
      <Animated.View style={[styles.progress, { backgroundColor: colors.primary }, line]} />
      <View style={styles.barInner}>
        {actions.map((a) => (
          <Pressable
            key={a.key}
            onPress={a.onPress}
            accessibilityRole="button"
            accessibilityLabel={a.label}
            accessibilityState={a.on === undefined ? undefined : { selected: a.on }}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
            <Icon name={a.icon} size={22} color={a.on ? 'footnote' : 'text'} />
            <AppText variant="caption" color={a.on ? 'footnote' : 'text'} numberOfLines={1}>
              {a.label}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  headerActions: { flexDirection: 'row' },
  page: { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', padding: space.lg, gap: space.md },
  body: { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', padding: space.lg, gap: space.xl, paddingBottom: space.xxl },
  section: { gap: space.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  verdict: { borderRadius: radius.lg, paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.xs, ...smoothCorners },
  verdictHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: { width: 11, height: 11, borderRadius: radius.pill },
  tabs: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    height: TABS_HEIGHT,
    paddingHorizontal: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3 },
  neighbours: { flexDirection: 'row', gap: space.sm },
  neighbour: { flex: 1, gap: space.xs, borderRadius: radius.lg, padding: space.lg, ...smoothCorners },
  bar: { borderTopWidth: StyleSheet.hairlineWidth },
  barInner: { flexDirection: 'row', width: '100%', maxWidth: maxContentWidth, alignSelf: 'center' },
  action: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 56, paddingTop: space.xs },
  progress: { position: 'absolute', top: -2, start: 0, end: 0, height: 3, transformOrigin: 'right' },
});
