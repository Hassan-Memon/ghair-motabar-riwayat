import { Host, Picker } from '@expo/ui';
import { bookShortName, type Chapter } from '@tehqeqat/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';

import { HadithList } from '@/components/hadith/hadith-list';
import { AppText, Card, SectionTitle, Segmented, UrduText } from '@/components/ui/primitives';
import { ErrorState, ListSkeleton } from '@/components/ui/states';
import { TabHeader } from '@/components/ui/tab-header';
import { useBooks, useChapters, useHadithList } from '@/hooks/queries';
import { useColors, useT } from '@/providers/app-providers';
import { maxContentWidth, space } from '@/theme/tokens';

export default function AllScreen() {
  const { t } = useT();
  const { colors, dark } = useColors();
  // `view=chapters` opens the chapters view (the home's «ابواب» card), also when the tab is already open.
  const { view: asked } = useLocalSearchParams<{ view?: string }>();
  const [view, setView] = useState<'list' | 'chapters'>(asked === 'chapters' ? 'chapters' : 'list');
  const [lastAsked, setLastAsked] = useState(asked);
  if (asked !== lastAsked) {
    setLastAsked(asked);
    if (asked === 'chapters' || asked === 'list') setView(asked);
  }
  // «کتاب منتخب کریں»: the list narrowed to one book, as on the website ('' is every book).
  const [book, setBook] = useState('');
  const books = useBooks();
  const list = useHadithList(book ? { book } : {});

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <TabHeader
        title={t('all.title')}
        subtitle={list.data ? t('all.count', { count: list.data.length }) : undefined}>
        <View style={styles.segment}>
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { value: 'list', label: t('all.list') },
              { value: 'chapters', label: t('all.chapters') },
            ]}
          />
        </View>
        {view === 'list' && books.data?.length ? (
          <View style={styles.bookRow}>
            <AppText variant="caption" color="textSecondary">
              {t('all.chooseBook')}
            </AppText>
            {/* Height only: sized to its contents, the web dropdown takes the longest title's width and overflows the screen. */}
            <Host
              matchContents={{ vertical: true }}
              style={styles.picker}
              colorScheme={dark ? 'dark' : 'light'}
              seedColor={colors.primary}
              layoutDirection="rightToLeft">
              <Picker selectedValue={book} onValueChange={setBook} accessibilityLabel={t('all.chooseBook')}>
                <Picker.Item label={t('all.allBooks')} value="" />
                {books.data.map((b) => (
                  <Picker.Item key={b.id} label={bookShortName(b.name) ?? b.name} value={b.name} />
                ))}
              </Picker>
            </Host>
          </View>
        ) : null}
      </TabHeader>
      {view === 'list' ? (
        <HadithList items={list.data} loading={list.isPending} error={list.error} onRetry={() => void list.refetch()} />
      ) : (
        <ChapterGroups />
      )}
    </View>
  );
}

/** Chapters grouped under their parent heading, with counts (the website's ابواب view). */
function ChapterGroups() {
  const { t } = useT();
  const chapters = useChapters();
  const sections = useMemo(() => {
    const groups = new Map<string, Chapter[]>();
    for (const c of chapters.data ?? []) {
      const key = c.parent ?? '';
      groups.set(key, [...(groups.get(key) ?? []), c]);
    }
    return [...groups].map(([title, data]) => ({ title, data }));
  }, [chapters.data]);

  if (chapters.isPending) return <ListSkeleton />;
  if (chapters.error) return <ErrorState onRetry={() => void chapters.refetch()} />;
  return (
    <SectionList
      sections={sections}
      keyExtractor={(c) => c.id}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (section.title ? <SectionTitle>{section.title}</SectionTitle> : null)}
      renderItem={({ item }) => (
        <Card
          style={styles.item}
          accessibilityLabel={item.name}
          onPress={() => router.push({ pathname: '/chapters/[slug]', params: { slug: item.slug } })}>
          <View style={styles.row}>
            <UrduText style={styles.flex}>{item.name}</UrduText>
            <AppText variant="caption" color="textSecondary">
              {t('all.count', { count: item.count })}
            </AppText>
          </View>
          {item.description ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={2}>
              {item.description}
            </AppText>
          ) : null}
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  segment: { marginTop: space.sm },
  bookRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  picker: { flex: 1, minWidth: 0 },
  content: { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', padding: space.lg, paddingBottom: space.xxl * 2 },
  item: { marginBottom: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
