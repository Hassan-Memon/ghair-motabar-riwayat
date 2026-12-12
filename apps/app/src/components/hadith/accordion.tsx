import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';

import { AppText, Icon, UrduText } from '@/components/ui/primitives';
import { useColors } from '@/providers/app-providers';
import { easeInOut } from '@/theme/motion';
import { elevation, motion, radius, smoothCorners, space } from '@/theme/tokens';

/**
 * A titled section that opens and closes; closed sections do not render their body.
 * Motion: the chevron turns and an opened body fades in. Height is never animated: Nastaliq
 * heights change with the reader's text size.
 *
 * Uncontrolled by default (`initiallyOpen`); pass `open` and `onToggle` to control it from the
 * screen (open or close every section at once). `grouped` drops its own card so a run of
 * sections sits in one `Group`, divided by hairlines; `first` leaves the top line off.
 */
export function Accordion({
  title,
  urduTitle,
  initiallyOpen = false,
  open: openProp,
  onToggle,
  grouped = false,
  first = false,
  onLayout,
  children,
}: {
  title?: string;
  urduTitle?: string;
  initiallyOpen?: boolean;
  open?: boolean;
  onToggle?: (open: boolean) => void;
  grouped?: boolean;
  first?: boolean;
  onLayout?: (e: LayoutChangeEvent) => void;
  children: ReactNode;
}) {
  const [openState, setOpenState] = useState(initiallyOpen);
  const open = openProp ?? openState;
  // Only a section the reader opens fades in; those open on arrival just appear.
  const [touched, setTouched] = useState(false);
  const reduced = useReducedMotion();
  const { colors, dark } = useColors();
  const label = urduTitle ?? title ?? '';
  return (
    <View
      onLayout={onLayout}
      style={
        grouped
          ? !first && { borderTopColor: colors.separator, borderTopWidth: StyleSheet.hairlineWidth }
          : [styles.card, { backgroundColor: colors.surface }, !dark && elevation.card]
      }>
      <Pressable
        onPress={() => {
          setTouched(true);
          setOpenState(!open);
          onToggle?.(!open);
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={label}
        style={({ pressed }) => [styles.header, pressed && { backgroundColor: colors.surfaceSunken }]}>
        <View style={styles.flex}>
          {urduTitle ? (
            <UrduText color="primary">{urduTitle}</UrduText>
          ) : (
            <AppText color="primary" weight="bold">
              {title}
            </AppText>
          )}
        </View>
        <Animated.View
          style={[
            { transform: [{ rotate: open ? '180deg' : '0deg' }] },
            !reduced && { transitionProperty: 'transform', transitionDuration: motion.normal, transitionTimingFunction: easeInOut },
          ]}>
          <Icon name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={16} color="textSecondary" />
        </Animated.View>
      </Pressable>
      {open ? (
        <Animated.View style={styles.body} entering={touched && !reduced ? FadeIn.duration(motion.fast + 30) : undefined}>
          {children}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, overflow: 'hidden', ...smoothCorners },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md },
  flex: { flex: 1 },
  body: { paddingHorizontal: space.lg, paddingBottom: space.lg },
});
