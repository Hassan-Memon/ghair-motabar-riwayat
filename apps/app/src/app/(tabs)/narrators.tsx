import { countByCentury, normalize, sortNarrators, type NarratorListItem, type NarratorSort } from '@tehqeqat/core';
import { router } from 'expo-router';
import { memo, useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { FilterField } from '@/components/ui/filter-field';
import { AppText, Chip, Segmented, UrduText } from '@/components/ui/primitives';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states';
import { TabHeader } from '@/components/ui/tab-header';
import { useNarrators } from '@/hooks/queries';
import { formatNumber, type MessageKey, type Translate } from '@/i18n';
import { useColors, useT } from '@/providers/app-providers';
import { fontFamily, maxContentWidth, radius, smoothCorners, space } from '@/theme/tokens';

const firstLetter = (name: string) => normalize(name).charAt(0);

/** «پہلی صدی ہجری» … ; «سنِ وفات درج نہیں» when the website gives no year. */
function centuryLabel(t: Translate, century: number | null): string {
  if (century === null) return t('narrators.centuryNone');
  if (century >= 1 && century <= 10) return t(`narrators.century${century}` as MessageKey);
  return t('narrators.centuryN', { n: century });
}

/** 'all', 'none' (no year of death) or a century number. */
type CenturyFilter = 'all' | 'none' | number;

export default function NarratorsScreen() {
  const { t, lang } = useT();
  const { colors } = useColors();
  const narrators = useNarrators();
  const [filter, setFilter] = useState('');
  const [letter, setLetter] = useState<string | null>(null);
  const [century, setCentury] = useState<CenturyFilter>('all');
  const [sort, setSort] = useState<NarratorSort>('name');
  const deferred = useDeferredValue(filter);

  const centuries = useMemo(() => countByCentury(narrators.data ?? []), [narrators.data]);

  const letters = useMemo(() => {
    const set = new Set((narrators.data ?? []).map((n) => firstLetter(n.name)).filter(Boolean));
    return [...set].sort((a, b) => a.localeCompare(b, 'ur'));
  }, [narrators.data]);

  const items = useMemo(() => {
    const q = normalize(deferred.trim());
    const filtered = (narrators.data ?? []).filter((n) => {
      if (century === 'none' ? n.century !== null : century !== 'all' && n.century !== century) return false;
      if (sort === 'name' && letter && firstLetter(n.name) !== letter) return false;
      if (!q) return true;
      return normalize(n.name).includes(q) || (n.arabic_name ? normalize(n.arabic_name).includes(q) : false);
    });
    return sortNarrators(filtered, sort);
  }, [narrators.data, deferred, letter, century, sort]);

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <TabHeader title={t('narrators.title')} subtitle={narrators.data ? formatNumber(lang, narrators.data.length) : undefined}>
        <FilterField value={filter} onChangeText={setFilter} placeholder={t('narrators.filter')} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          accessibilityLabel={t('narrators.byCentury')}>
          <Chip label={t('narrators.all')} selected={century === 'all'} onPress={() => setCentury('all')} />
          {centuries.map((c) => {
            const key: CenturyFilter = c.century ?? 'none';
            return (
              <Chip
                key={String(key)}
                label={t('narrators.centuryChip', { label: centuryLabel(t, c.century), count: c.count })}
                selected={century === key}
                onPress={() => setCentury(century === key ? 'all' : key)}
              />
            );
          })}
        </ScrollView>
        <Segmented
          value={sort}
          onChange={setSort}
          options={[
            { value: 'name', label: t('narrators.sortName') },
            { value: 'death', label: t('narrators.sortDeath') },
            { value: 'mentions', label: t('narrators.sortMentions') },
          ]}
        />
        {sort === 'name' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <Chip label={t('narrators.all')} selected={!letter} onPress={() => setLetter(null)} />
            {letters.map((l) => (
              <Chip key={l} label={l} selected={letter === l} onPress={() => setLetter(letter === l ? null : l)} />
            ))}
          </ScrollView>
        ) : null}
      </TabHeader>
      {narrators.isPending ? (
        <ListSkeleton />
      ) : narrators.error ? (
        <ErrorState onRetry={() => void narrators.refetch()} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => n.slug}
          contentContainerStyle={styles.content}
          keyboardDismissMode="on-drag"
          initialNumToRender={10}
          renderItem={({ item, index }) => <NarratorRow n={item} first={index === 0} last={index === items.length - 1} />}
          ListEmptyComponent={
            <EmptyState icon={{ ios: 'person.crop.circle.badge.questionmark', android: 'person_search', web: 'person_search' }} title={t('search.noResults', { query: filter })} />
          }
        />
      )}
    </View>
  );
}

/** One row of the list; the rows together read as one group divided by hairlines, not a card each. */
const NarratorRow = memo(function NarratorRow({ n, first, last }: { n: NarratorListItem; first: boolean; last: boolean }) {
  const { t } = useT();
  const { colors } = useColors();
  const mentions = n.hadith_count === 1 ? t('narrators.mentionsOne') : t('narrators.mentions', { count: n.hadith_count });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[n.name, n.arabic_name, n.death_note, mentions].filter(Boolean).join('۔ ')}
      onPress={() => router.push({ pathname: '/narrators/[slug]', params: { slug: n.slug } })}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.surfaceSunken : colors.surface },
        first && styles.rowFirst,
        last && styles.rowLast,
        !last && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth },
      ]}>
      <UrduText>{n.name}</UrduText>
      {n.arabic_name ? (
        <AppText variant="caption" color="textSecondary" style={{ fontFamily: fontFamily.arabic }}>
          {n.arabic_name}
        </AppText>
      ) : null}
      <View style={styles.meta}>
        {n.death_note ? (
          <AppText variant="caption" color="textMuted">
            {n.death_note}
          </AppText>
        ) : null}
        <AppText variant="caption" color="textMuted">
          {mentions}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chips: { gap: space.xs, paddingVertical: space.xs },
  content: { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', padding: space.lg, paddingBottom: space.xxl * 2 },
  row: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.xxs },
  rowFirst: { borderTopStartRadius: radius.lg, borderTopEndRadius: radius.lg, ...smoothCorners },
  rowLast: { borderBottomStartRadius: radius.lg, borderBottomEndRadius: radius.lg, ...smoothCorners },
  meta: { flexDirection: 'row', gap: space.md, flexWrap: 'wrap' },
});
