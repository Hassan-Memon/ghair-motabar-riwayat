import { normalize, type Source } from '@tehqeqat/core';
import { router } from 'expo-router';
import { memo, useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { FilterField } from '@/components/ui/filter-field';
import { AppText } from '@/components/ui/primitives';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states';
import { useSources } from '@/hooks/queries';
import { useColors, useT } from '@/providers/app-providers';
import { useTypography } from '@/theme/typography';
import { maxContentWidth, maxFontScale, radius, space, typeScale } from '@/theme/tokens';

/** «مصادر»: the books cited in the research footnotes, as the website lists them. */
export default function SourcesScreen() {
  const { t } = useT();
  const { colors } = useColors();
  const sources = useSources();
  const [filter, setFilter] = useState('');
  const deferred = useDeferredValue(filter);

  const items = useMemo(() => {
    const q = normalize(deferred.trim());
    const all = sources.data ?? [];
    return q ? all.filter((s) => normalize(s.name).includes(q)) : all;
  }, [sources.data, deferred]);

  if (sources.isPending) return <ListSkeleton />;
  if (sources.error) return <ErrorState onRetry={() => void sources.refetch()} />;
  if (sources.data.length === 0) {
    // A snapshot built before sources were added; the next content update brings them.
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <EmptyState icon={{ ios: 'books.vertical', android: 'menu_book', web: 'menu_book' }} title={t('sources.empty')} hint={t('sources.emptyHint')} />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={styles.content}
      data={items}
      keyExtractor={(s) => s.name}
      initialNumToRender={16}
      ListHeaderComponent={
        <View style={styles.header}>
          <AppText color="textSecondary">{t('sources.intro', { count: sources.data.length })}</AppText>
          <FilterField value={filter} onChangeText={setFilter} placeholder={t('sources.filter')} />
        </View>
      }
      ListEmptyComponent={
        <EmptyState icon={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} title={t('search.noResults', { query: filter })} />
      }
      renderItem={({ item, index }) => <SourceRow source={item} last={index === items.length - 1} />}
    />
  );
}

const SourceRow = memo(function SourceRow({ source, last }: { source: Source; last: boolean }) {
  const { t } = useT();
  const { colors } = useColors();
  const { script } = useTypography();
  const count = t('books.count', { count: source.count });
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/sources/[name]', params: { name: source.name } })}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.surfaceSunken : colors.surface },
        !last && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth },
      ]}>
      <Text maxFontSizeMultiplier={maxFontScale} style={[script('arabic', typeScale.body), styles.name, { color: colors.text }]}>
        {source.name}
      </Text>
      <AppText variant="caption" color="textMuted">
        {count}
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', padding: space.lg, paddingBottom: space.xxl * 2 },
  header: { gap: space.xs, marginBottom: space.md },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    minHeight: 48,
    borderRadius: radius.sm,
  },
  name: { flex: 1, writingDirection: 'rtl' },
});
