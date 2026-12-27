import { RULING_FILTERS } from '@tehqeqat/core';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/primitives';
import { useColors, useT } from '@/providers/app-providers';
import { radius, rulingColor, space } from '@/theme/tokens';

type Labelled = (typeof RULING_FILTERS)[number];

/** The four categories the website labels; any other has no label to show. */
export function isLabelledRuling(ruling: string | null | undefined): ruling is Labelled {
  return (RULING_FILTERS as readonly string[]).includes(ruling ?? '');
}

/** The website's label for a ruling, with its colour as a dot and a faint ground. */
export function RulingTag({ ruling, onHero }: { ruling: string | null | undefined; onHero?: boolean }) {
  const { t } = useT();
  const { colors } = useColors();
  if (!isLabelledRuling(ruling)) return null;
  const name = onHero ? 'heroText' : rulingColor(ruling);
  return (
    // The hex pair after the colour is its opacity.
    <View style={[styles.tag, { backgroundColor: `${colors[name]}${onHero ? '1F' : '1A'}` }]}>
      <View style={[styles.dot, { backgroundColor: onHero ? colors.heroAccent : colors[name] }]} />
      <AppText variant="caption" color={name} style={styles.shrink}>
        {t(`ruling.${ruling}`)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.xxs,
    borderRadius: radius.md,
    maxWidth: '100%',
  },
  dot: { width: 9, height: 9, borderRadius: radius.pill },
  shrink: { flexShrink: 1 },
});
