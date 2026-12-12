import { StyleSheet, View, type DimensionValue } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { useColors, useT } from '@/providers/app-providers';
import { radius, space } from '@/theme/tokens';

import { AppText, Button, Icon, type IconName } from './primitives';

/** A grey bar that breathes while content loads; still when the system asks for reduced motion. */
export function Skeleton({ width = '100%', height = 16 }: { width?: DimensionValue; height?: number }) {
  const { colors } = useColors();
  const reduced = useReducedMotion();
  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius.sm, backgroundColor: colors.surfaceSunken, opacity: 0.75 },
        !reduced && pulse,
      ]}
    />
  );
}

// Constant motion, so linear; 700 ms each way as before.
const pulse = {
  animationName: { from: { opacity: 0.5 }, to: { opacity: 1 } },
  animationDuration: 700,
  animationDirection: 'alternate',
  animationIterationCount: 'infinite',
  animationTimingFunction: 'linear',
} as const;

/** Placeholder cards while a list loads. */
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  const { colors } = useColors();
  const { t } = useT();
  return (
    <View style={styles.list} accessibilityLabel={t('common.loading')} accessibilityRole="progressbar">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={[styles.card, { backgroundColor: colors.surface }]}>
          <Skeleton width="92%" height={18} />
          <Skeleton width="70%" height={18} />
          <Skeleton width="40%" height={12} />
        </View>
      ))}
    </View>
  );
}

export function EmptyState({ icon, title, hint }: { icon: IconName; title: string; hint?: string }) {
  return (
    <View style={styles.center}>
      <Icon name={icon} size={40} color="textMuted" />
      <AppText variant="title" style={styles.centerText}>
        {title}
      </AppText>
      {hint ? (
        <AppText color="textSecondary" style={styles.centerText}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

export function ErrorState({ onRetry, message }: { onRetry?: () => void; message?: string }) {
  const { t } = useT();
  return (
    <View style={styles.center}>
      <Icon name={{ ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' }} size={40} color="danger" />
      <AppText variant="title" style={styles.centerText}>
        {message ?? t('common.error')}
      </AppText>
      {onRetry ? <Button label={t('common.retry')} onPress={onRetry} kind="soft" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md, padding: space.lg },
  card: { borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  center: { alignItems: 'center', justifyContent: 'center', padding: space.xxl, gap: space.md, flexGrow: 1 },
  centerText: { textAlign: 'center' },
});
