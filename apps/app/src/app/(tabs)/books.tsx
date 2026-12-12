import { bookShortName, seriesName, type Book, type LibraryFile } from '@tehqeqat/core';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Group, Icon, IconButton, ListRow, ScreenScroll, SectionTitle, UrduText } from '@/components/ui/primitives';
import { ErrorState, ListSkeleton } from '@/components/ui/states';
import { TabHeader } from '@/components/ui/tab-header';
import { useBooks, useOtherFiles } from '@/hooks/queries';
import { formatNumber } from '@/i18n';
import { openExternal } from '@/lib/open-external';
import { useColors, useT } from '@/providers/app-providers';
import { radius, space } from '@/theme/tokens';

const PDF_ICON = { ios: 'doc.richtext', android: 'picture_as_pdf', web: 'picture_as_pdf' } as const;

/**
 * The website's books page: the series with its parts (year, count, PDF), its introduction and
 * method, the «تعاقبات», and the library's other PDFs («دیگر»).
 */
export default function BooksScreen() {
  const { t } = useT();
  const { colors } = useColors();
  const books = useBooks();
  const others = useOtherFiles();
  const series = books.data?.filter((b) => b.is_series) ?? [];
  const taaqubat = books.data?.filter((b) => !b.is_series) ?? [];
  const seriesTotal = series.reduce((n, b) => n + b.count, 0);

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <TabHeader title={t('books.title')} />
      {books.isPending ? (
        <ListSkeleton />
      ) : books.error ? (
        <ErrorState onRetry={() => void books.refetch()} />
      ) : (
        <ScreenScroll>
          {series.length > 0 ? (
            <View style={styles.groupHead}>
              <UrduText size="title" accessibilityRole="header">
                {seriesName(series[0]!.name)}
              </UrduText>
              <AppText variant="caption" color="textSecondary">
                {t('books.seriesSummary', { parts: series.length, count: seriesTotal })}
              </AppText>
            </View>
          ) : null}
          <Group>
            {series.map((b, i) => (
              <BookRow
                key={b.id}
                book={b}
                title={bookShortName(b.name) ?? t('books.volume', { n: b.volume_no ?? i + 1 })}
                leading={<VolumeNumber n={b.volume_no ?? i + 1} />}
                last={false}
              />
            ))}
            <ListRow
              icon={{ ios: 'book', android: 'menu_book', web: 'menu_book' }}
              label={t('books.method')}
              onPress={() => router.push('/about')}
              last
            />
          </Group>

          {taaqubat.length > 0 ? <SectionTitle>{t('books.taaqubat')}</SectionTitle> : null}
          {taaqubat.length > 0 ? (
            <Group>
              {taaqubat.map((b, i) => (
                <BookRow key={b.id} book={b} title={b.name} last={i === taaqubat.length - 1} />
              ))}
            </Group>
          ) : null}

          {others.data?.length ? <SectionTitle>{t('books.others', { count: others.data.length })}</SectionTitle> : null}
          {others.data?.length ? (
            <Group>
              {others.data.map((f, i) => (
                <FileRow key={f.id} file={f} last={i === others.data.length - 1} />
              ))}
            </Group>
          ) : null}
        </ScreenScroll>
      )}
    </View>
  );
}

function openBook(b: Book) {
  router.push({ pathname: '/books/[book]', params: { book: b.name } });
}

function VolumeNumber({ n }: { n: number }) {
  const { lang } = useT();
  const { colors } = useColors();
  return (
    <View style={[styles.number, { backgroundColor: colors.primarySoft }]}>
      <AppText weight="bold" color="primarySoftText">
        {formatNumber(lang, n)}
      </AppText>
    </View>
  );
}

/** A book: its name, the year it was published and its count; the PDF button when it has one. */
function BookRow({ book, title, leading, last }: { book: Book; title: string; leading?: ReactNode; last: boolean }) {
  const { t } = useT();
  const { colors } = useColors();
  const year = book.published_at ? Number(book.published_at.slice(0, 4)) : null;
  const detail = year ? t('books.partDetail', { year, count: book.count }) : t('books.count', { count: book.count });
  // The PDF button sits beside the row's button, not inside it (a button in a button is invalid on the web).
  return (
    <View style={[styles.row, !last && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <Pressable
        onPress={() => openBook(book)}
        accessibilityRole="button"
        accessibilityLabel={`${book.name}، ${detail}`}
        style={({ pressed }) => [styles.rowMain, pressed && { backgroundColor: colors.surfaceSunken }]}>
        {leading}
        <View style={styles.flex}>
          <UrduText numberOfLines={2}>{title}</UrduText>
          <AppText variant="caption" color="textSecondary">
            {detail}
          </AppText>
        </View>
      </Pressable>
      {book.pdf_url ? (
        <View style={styles.trailing}>
          <IconButton icon={PDF_ICON} label={t('books.pdf')} onPress={() => openExternal(book.pdf_url!)} />
        </View>
      ) : null}
    </View>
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
  flex: { flex: 1 },
  groupHead: { gap: space.xxs, paddingHorizontal: space.xs },
  row: { flexDirection: 'row', alignItems: 'stretch', minHeight: 56 },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingStart: space.lg, paddingEnd: space.sm, paddingVertical: space.sm },
  trailing: { justifyContent: 'center', paddingEnd: space.md },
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
  number: { width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
