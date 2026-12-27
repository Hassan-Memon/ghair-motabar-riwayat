import { seriesName, type Book, type LibraryFile } from '@tehqeqat/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BookCover } from '@/components/hadith/book-cover';
import { BookShelf, openBook } from '@/components/hadith/book-shelf';
import { TopicGrid } from '@/components/hadith/topic-grid';
import { AppText, Group, Icon, ListRow, ScreenScroll, SectionTitle, Segmented, UrduText } from '@/components/ui/primitives';
import { ErrorState, ListSkeleton } from '@/components/ui/states';
import { TabHeader } from '@/components/ui/tab-header';
import { useBooks, useOtherFiles } from '@/hooks/queries';
import { openExternal } from '@/lib/open-external';
import { useColors, useT } from '@/providers/app-providers';
import { space } from '@/theme/tokens';

const PDF_ICON = { ios: 'doc.richtext', android: 'picture_as_pdf', web: 'picture_as_pdf' } as const;

type BooksView = 'books' | 'topics';

/**
 * The website's books page: the series on a shelf, its introduction and method, the «تعاقبات»
 * and the library's other PDFs («دیگر»). The second view is the chapters, by their headings.
 */
export default function BooksScreen() {
  const { t } = useT();
  const { colors } = useColors();
  const books = useBooks();
  const others = useOtherFiles();
  // `view=topics` opens the topics (the home's «تمام موضوعات»), also when the tab is already open.
  const { view: asked } = useLocalSearchParams<{ view?: string }>();
  const [view, setView] = useState<BooksView>(asked === 'topics' ? 'topics' : 'books');
  const [lastAsked, setLastAsked] = useState(asked);
  if (asked !== lastAsked) {
    setLastAsked(asked);
    if (asked === 'topics') setView('topics');
  }
  const choose = (v: BooksView) => {
    setView(v);
    // So that the home can ask for the topics again.
    router.setParams({ view: undefined });
  };
  const all = books.data ?? [];
  const series = all.filter((b) => b.is_series);

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <TabHeader title={t('books.title')}>
        <Segmented
          value={view}
          onChange={choose}
          options={[
            { value: 'books', label: t('books.tabBooks') },
            { value: 'topics', label: t('home.topics') },
          ]}
        />
      </TabHeader>
      {books.isPending ? (
        <ListSkeleton />
      ) : books.error ? (
        <ErrorState onRetry={() => void books.refetch()} />
      ) : view === 'topics' ? (
        <ScreenScroll>
          <TopicGrid />
        </ScreenScroll>
      ) : (
        <ScreenScroll>
          {series.length > 0 ? (
            <View>
              <UrduText size="lead">{seriesName(series[0]!.name)}</UrduText>
              <AppText variant="caption" color="textSecondary">
                {t('books.seriesSummary', { parts: series.length, count: series.reduce((n, b) => n + b.count, 0) })}
              </AppText>
            </View>
          ) : null}
          <BookShelf books={all} />
          <Group>
            <ListRow
              icon={{ ios: 'book', android: 'menu_book', web: 'menu_book' }}
              label={t('books.method')}
              onPress={() => router.push('/about')}
              last
            />
          </Group>

          {all.length > series.length ? (
            <View>
              <SectionTitle>{t('books.taaqubat')}</SectionTitle>
              {all.map((b, i) => (b.is_series ? null : <BookRow key={b.id} book={b} index={i} />))}
            </View>
          ) : null}

          {others.data?.length ? (
            <>
              <SectionTitle>{t('books.others', { count: others.data.length })}</SectionTitle>
              <Group>
                {others.data.map((f, i) => (
                  <FileRow key={f.id} file={f} last={i === others.data.length - 1} />
                ))}
              </Group>
            </>
          ) : null}
        </ScreenScroll>
      )}
    </View>
  );
}

/** A book that is not part of the series: its cover, name, year and count. */
function BookRow({ book, index }: { book: Book; index: number }) {
  const { t } = useT();
  const { colors } = useColors();
  const year = book.published_at ? Number(book.published_at.slice(0, 4)) : null;
  const detail = year ? t('books.partDetail', { year, count: book.count }) : t('books.count', { count: book.count });
  return (
    <Pressable
      onPress={() => openBook(book)}
      accessibilityRole="button"
      accessibilityLabel={`${book.name}، ${detail}`}
      style={({ pressed }) => [styles.book, { borderBottomColor: colors.separator }, pressed && { backgroundColor: colors.surface }]}>
      <BookCover index={index} volume={null} width={54} />
      <View style={styles.flex}>
        <UrduText numberOfLines={3}>{book.name}</UrduText>
        <AppText variant="caption" color="textSecondary">
          {detail}
        </AppText>
      </View>
    </Pressable>
  );
}

/** One of the library's other PDFs; it opens online. */
function FileRow({ file, last }: { file: LibraryFile; last: boolean }) {
  const { colors } = useColors();
  return (
    <Pressable
      onPress={() => openExternal(file.url)}
      accessibilityRole="link"
      accessibilityLabel={file.name}
      style={({ pressed }) => [styles.fileRow, pressed && { backgroundColor: colors.surfaceSunken }]}>
      <Icon name={PDF_ICON} size={20} color="primary" />
      <View style={[styles.rowBody, !last && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <AppText style={styles.flex}>{file.name.replace(/\.pdf$/i, '')}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  book: { flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingVertical: space.md, borderBottomWidth: StyleSheet.hairlineWidth },
  fileRow: { flexDirection: 'row', alignItems: 'center', paddingStart: space.lg, gap: space.md, minHeight: 52 },
  rowBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    paddingEnd: space.md,
    alignSelf: 'stretch',
  },
});
