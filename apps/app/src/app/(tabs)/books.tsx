import type { Book } from '@tehqeqat/core';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Card, Group, ScreenScroll, SectionTitle, UrduText } from '@/components/ui/primitives';
import { ErrorState, ListSkeleton } from '@/components/ui/states';
import { TabHeader } from '@/components/ui/tab-header';
import { useBooks } from '@/hooks/queries';
import { useColors, useT } from '@/providers/app-providers';
import { formatNumber } from '@/i18n';
import { radius, space } from '@/theme/tokens';

export default function BooksScreen() {
  const { t } = useT();
  const { colors } = useColors();
  const books = useBooks();
  const series = books.data?.filter((b) => b.is_series) ?? [];
  const other = books.data?.filter((b) => !b.is_series) ?? [];

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <TabHeader title={t('books.title')} />
      {books.isPending ? (
        <ListSkeleton />
      ) : books.error ? (
        <ErrorState onRetry={() => void books.refetch()} />
      ) : (
        <ScreenScroll>
          <SectionTitle>{t('books.series')}</SectionTitle>
          <Group>
            {series.map((b, i) => (
              <VolumeRow key={b.id} book={b} last={i === series.length - 1} />
            ))}
          </Group>
          {other.length > 0 ? <SectionTitle>{t('books.other')}</SectionTitle> : null}
          {other.map((b) => (
            <Card key={b.id} accessibilityLabel={b.name} onPress={() => openBook(b)}>
              <UrduText>{b.name}</UrduText>
              <AppText variant="caption" color="textSecondary">
                {t('books.count', { count: b.count })}
              </AppText>
            </Card>
          ))}
        </ScreenScroll>
      )}
    </View>
  );
}

function openBook(b: Book) {
  router.push({ pathname: '/books/[book]', params: { book: b.name } });
}

/** A row per part of the series: its number, its name as the title gives it, its count. */
function VolumeRow({ book, last }: { book: Book; last: boolean }) {
  const { t, lang } = useT();
  const { colors } = useColors();
  return (
    <Pressable
      onPress={() => openBook(book)}
      accessibilityRole="button"
      accessibilityLabel={book.name}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceSunken }]}>
      <View style={[styles.number, { backgroundColor: colors.primarySoft }]}>
        <AppText weight="bold" color="primarySoftText">
          {formatNumber(lang, book.volume_no ?? '')}
        </AppText>
      </View>
      <View style={[styles.rowBody, !last && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <UrduText style={styles.flex} numberOfLines={1}>
          {/* The part's name as the book title gives it, e.g. «حصہ اول». */}
          {/\(([^)]+)\)/.exec(book.name)?.[1] ?? t('books.volume', { n: book.volume_no ?? 0 })}
        </UrduText>
        <AppText variant="caption" color="textSecondary">
          {t('books.count', { count: book.count })}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingStart: space.lg, gap: space.md, minHeight: 56 },
  rowBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    paddingEnd: space.lg,
    alignSelf: 'stretch',
  },
  number: { width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
