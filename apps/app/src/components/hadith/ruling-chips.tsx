import { RULING_FILTERS } from '@tehqeqat/core';
import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components/ui/primitives';
import { useT } from '@/providers/app-providers';
import { rulingColor, space } from '@/theme/tokens';

/**
 * The website's ruling filter: «تمام احکام» and its four categories, each with a count.
 * Categories without a website filter (not-established, baseless) count towards «تمام احکام»
 * only, as on the website. Renders nothing on a snapshot without categories.
 */
export function RulingChips({
  counts,
  selected,
  onSelect,
}: {
  counts: Record<string, number> | undefined;
  selected: string | undefined;
  onSelect: (ruling: string | undefined) => void;
}) {
  const { t } = useT();
  if (!counts || Object.keys(counts).length === 0) return null;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.bleed}
      contentContainerStyle={styles.row}
      accessibilityLabel={t('ruling.title')}>
      <Chip label={t('ruling.chip', { label: t('ruling.all'), count: total })} selected={!selected} onPress={() => onSelect(undefined)} />
      {RULING_FILTERS.filter((r) => (counts[r] ?? 0) > 0 || r === selected).map((r) => (
        <Chip
          key={r}
          dot={rulingColor(r)}
          label={t('ruling.chip', { label: t(`ruling.${r}`), count: counts[r] ?? 0 })}
          selected={selected === r}
          onPress={() => onSelect(selected === r ? undefined : r)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // The chips scroll to the screen's edges, past the page's padding.
  bleed: { marginHorizontal: -space.lg, flexGrow: 0 },
  row: { gap: space.sm, paddingHorizontal: space.lg },
});
