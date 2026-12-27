import { TabList, TabSlot, Tabs, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { AppText, Icon, type IconName } from '@/components/ui/primitives';
import type { MessageKey } from '@/i18n';
import { useColors, useT } from '@/providers/app-providers';
import { maxContentWidth, radius, space } from '@/theme/tokens';

/** Web and desktop: a bottom tab bar like the phone apps (native tabs render as a top pill on web). */
const TABS: { name: string; href: '/' | '/books' | '/search' | '/narrators' | '/saved'; label: MessageKey; icon: IconName }[] = [
  { name: 'index', href: '/', label: 'tabs.home', icon: { web: 'home' } },
  { name: 'books', href: '/books', label: 'tabs.books', icon: { web: 'library_books' } },
  { name: 'search', href: '/search', label: 'tabs.search', icon: { web: 'search' } },
  { name: 'narrators', href: '/narrators', label: 'tabs.narrators', icon: { web: 'groups' } },
  { name: 'saved', href: '/saved', label: 'tabs.saved', icon: { web: 'bookmark' } },
];

export default function WebTabsLayout() {
  const { t } = useT();
  const { colors } = useColors();
  return (
    <Tabs style={styles.flex}>
      <TabSlot style={styles.flex} />
      <TabList asChild>
        <View style={StyleSheet.flatten([styles.bar, { backgroundColor: colors.background, borderTopColor: colors.separator }])}>
          {/* Directly inside: the router finds triggers one level down only, and without them no tab works. */}
          {TABS.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton icon={tab.icon} label={t(tab.label)} />
            </TabTrigger>
          ))}
        </View>
      </TabList>
    </Tabs>
  );
}

function TabButton({ isFocused, icon, label, ...props }: TabTriggerSlotProps & { icon: IconName; label: string }) {
  const { colors } = useColors();
  const color = isFocused ? 'primary' : 'textSecondary';
  return (
    <Pressable {...(props as PressableProps)} accessibilityRole="tab" accessibilityLabel={label} style={styles.tab}>
      <View style={[styles.mark, isFocused && { backgroundColor: colors.primarySoft }]}>
        <Icon name={icon} size={22} color={color} />
      </View>
      <AppText variant="caption" color={color} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: { borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'center' },
  mark: { paddingHorizontal: space.lg, paddingVertical: space.xxs, borderRadius: radius.pill },
  tab: { flex: 1, maxWidth: maxContentWidth / TABS.length, alignItems: 'center', paddingTop: space.xs, paddingBottom: space.xs, gap: 0 },
});
