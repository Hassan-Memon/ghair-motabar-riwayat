import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type ScrollViewProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { useColors } from '@/providers/app-providers';
import { maxContentWidth, maxFontScale, radius, smoothCorners, space, type ColorName } from '@/theme/tokens';
import { popAnimation, pressedScale, pressTransition } from '@/theme/motion';
import { useTypography, type TypeVariant } from '@/theme/typography';

// ── text ─────────────────────────────────────────────────────────────────────

export function AppText({
  variant = 'body',
  color = 'text',
  weight,
  style,
  ...rest
}: TextProps & { variant?: TypeVariant; color?: ColorName; weight?: 'bold' }) {
  const { colors } = useColors();
  const { ui, hasBold } = useTypography();
  return (
    <Text
      maxFontSizeMultiplier={maxFontScale}
      {...rest}
      style={[ui(variant), { color: colors[color], writingDirection: 'rtl' }, weight && hasBold && styles.bold, style]}
    />
  );
}

/** Urdu content text (titles, excerpts) in the reader's chosen Nastaliq face. */
export function UrduText({
  size = 'body',
  scaled = false,
  color = 'text',
  style,
  ...rest
}: TextProps & { size?: TypeVariant; scaled?: boolean; color?: ColorName }) {
  const { colors } = useColors();
  const t = useTypography();
  const fontSize = scaled ? t.scaled(size) : t.scaled(size) / t.textScale;
  return <Text maxFontSizeMultiplier={maxFontScale} {...rest} style={[t.script('urdu', fontSize), styles.urdu, { color: colors[color] }, style]} />;
}

// ── icons ────────────────────────────────────────────────────────────────────

export type IconName = SymbolViewProps['name'];

export function Icon({ name, size = 22, color = 'text' }: { name: IconName; size?: number; color?: ColorName }) {
  const { colors } = useColors();
  // Icons sit beside a text label (or inside a labelled button), so screen readers skip them.
  return (
    <SymbolView
      name={name}
      size={size}
      tintColor={colors[color]}
      resizeMode="scaleAspectFit"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    />
  );
}

// ── layout ───────────────────────────────────────────────────────────────────

/** Scrollable screen body, centred and capped in width on tablets and desktop. */
export function ScreenScroll({
  children,
  contentContainerStyle,
  ref,
  ...rest
}: ScrollViewProps & { children: ReactNode; ref?: Ref<ComponentRef<typeof ScrollView>> }) {
  const { colors } = useColors();
  return (
    <ScrollView
      {...rest}
      ref={ref}
      style={[{ backgroundColor: colors.background }, rest.style]}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.screenContent, contentContainerStyle]}>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, onPress, accessibilityLabel }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const { colors } = useColors();
  const base = [styles.card, { backgroundColor: colors.surface }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      // A card is wide: it darkens under the finger rather than shrinking.
      style={({ pressed }) => [base, pressed && { backgroundColor: colors.surfaceSunken }]}>
      {children}
    </Pressable>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <View style={styles.sectionTitle}>
      <AppText variant="title" accessibilityRole="header" style={styles.flex}>
        {children}
      </AppText>
      {action}
    </View>
  );
}

/** A tappable row in a grouped list (More, Settings). */
export function ListRow({
  icon,
  label,
  detail,
  onPress,
  last,
  trailing,
}: {
  icon?: IconName;
  label: string;
  detail?: string;
  onPress?: () => void;
  last?: boolean;
  trailing?: ReactNode;
}) {
  const { colors } = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceSunken }]}>
      {icon ? <Icon name={icon} size={20} color="primary" /> : null}
      <View style={[styles.rowBody, !last && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <View style={styles.flex}>
          <AppText>{label}</AppText>
          {detail ? (
            <AppText variant="caption" color="textSecondary">
              {detail}
            </AppText>
          ) : null}
        </View>
        {trailing ??
          (onPress ? <Icon name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }} size={14} color="textMuted" /> : null)}
      </View>
    </Pressable>
  );
}

export function Group({ children }: { children: ReactNode }) {
  const { colors } = useColors();
  return <View style={[styles.group, { backgroundColor: colors.surface }]}>{children}</View>;
}

// ── controls ─────────────────────────────────────────────────────────────────

/**
 * A button-like control: it shrinks a little the moment a finger lands (feedback on press-in,
 * the action on release). With reduced motion it dims instead. `style` is the look, drawn by the
 * inner view so the scale takes the background with it; `outerStyle` is layout only.
 */
function ScalePressable({
  style,
  outerStyle,
  children,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  style: (pressed: boolean) => StyleProp<ViewStyle>;
  outerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <Pressable {...rest} style={outerStyle}>
      {({ pressed }) => (
        <Animated.View
          style={[
            style(pressed),
            reduced ? pressed && styles.dim : [pressTransition, { transform: [{ scale: pressed ? pressedScale : 1 }] }],
          ]}>
          {children}
        </Animated.View>
      )}
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, style, dot }: {
  label: string;
  /** A ruling's colour, as a dot before its label. */
  dot?: ColorName;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useColors();
  return (
    <ScalePressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      outerStyle={style}
      style={() => [styles.chip, { backgroundColor: selected ? colors.primary : colors.surface }]}>
      {dot ? <View style={[styles.dot, { backgroundColor: selected ? colors.primaryText : colors[dot] }]} /> : null}
      <AppText variant="caption" color={selected ? 'primaryText' : 'text'}>
        {label}
      </AppText>
    </ScalePressable>
  );
}

/** A small label; with `onPress` it is a link and looks like one (primary tint). */
export function Badge({ label, onPress, style }: { label: string; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  const { colors } = useColors();
  const text = (
    <AppText variant="caption" color={onPress ? 'primarySoftText' : 'textSecondary'} numberOfLines={1}>
      {label}
    </AppText>
  );
  if (!onPress) return <View style={[styles.badge, { backgroundColor: colors.surfaceSunken }, style]}>{text}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      hitSlop={6}
      style={({ pressed }) => [styles.badge, { backgroundColor: pressed ? colors.surfaceSunken : colors.primarySoft }, style]}>
      {text}
    </Pressable>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const { colors } = useColors();
  return (
    <View style={[styles.segmented, { backgroundColor: colors.surfaceSunken }]} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={[styles.segment, on && { backgroundColor: colors.raised }]}>
            <AppText variant="caption" color={on ? 'primary' : 'textSecondary'}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Button({ label, onPress, icon, kind = 'primary', disabled }: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  kind?: 'primary' | 'soft';
  disabled?: boolean;
}) {
  const { colors } = useColors();
  const fg: ColorName = kind === 'primary' ? 'primaryText' : 'primarySoftText';
  return (
    <ScalePressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={() => [
        styles.button,
        { backgroundColor: kind === 'primary' ? colors.primary : colors.primarySoft },
        disabled && styles.dim,
      ]}>
      {icon ? <Icon name={icon} size={18} color={fg} /> : null}
      <AppText color={fg} weight="bold">
        {label}
      </AppText>
    </ScalePressable>
  );
}

/**
 * An icon-only button. `active` marks a state it turns on (a bookmark; `undefined` while it
 * loads): the icon swells once when the reader turns it on, as the visual answer to the tap.
 */
export function IconButton({ icon, label, onPress, color = 'primary', active }: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: ColorName;
  active?: boolean;
}) {
  const reduced = useReducedMotion();
  // Count the times it turned on (React's «previous prop» pattern). `undefined` is «not known
  // yet»: a saved bookmark loading in is not the reader turning it on.
  const [prev, setPrev] = useState(active);
  const [pops, setPops] = useState(0);
  if (active !== prev) {
    setPrev(active);
    if (active && prev !== undefined) setPops((n) => n + 1);
  }
  return (
    <ScalePressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={active === undefined ? undefined : { selected: active }}
      style={() => styles.iconButton}>
      {/* A new key restarts the swell; the first render never plays it. */}
      <Animated.View key={pops} style={pops > 0 && !reduced ? popAnimation : undefined}>
        <Icon name={icon} size={22} color={color} />
      </Animated.View>
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '700' } as TextStyle,
  urdu: { writingDirection: 'rtl', paddingTop: 2 },
  flex: { flex: 1 },
  screenContent: {
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    padding: space.lg,
    gap: space.lg,
    paddingBottom: space.xxl * 2,
  },
  card: { borderRadius: radius.lg, padding: space.lg, gap: space.sm, ...smoothCorners },
  dim: { opacity: 0.6 },
  sectionTitle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.sm,
    marginTop: space.md,
  },
  group: { borderRadius: radius.lg, overflow: 'hidden', ...smoothCorners },
  row: { flexDirection: 'row', alignItems: 'center', paddingStart: space.lg, gap: space.md, minHeight: 52 },
  rowBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    paddingEnd: space.lg,
    alignSelf: 'stretch',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 44,
    paddingHorizontal: space.md + 2,
    borderRadius: radius.md + 2,
    ...smoothCorners,
  },
  dot: { width: 9, height: 9, borderRadius: radius.pill },
  badge: { paddingHorizontal: space.sm, paddingVertical: space.xxs, borderRadius: radius.sm, maxWidth: '100%' },
  segmented: { flexDirection: 'row', borderRadius: radius.md, padding: space.xxs + 1, ...smoothCorners },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: radius.md - 2 },
  button: {
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.md,
    ...smoothCorners,
  },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
