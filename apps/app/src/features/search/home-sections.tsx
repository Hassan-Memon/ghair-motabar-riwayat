import { pickSample } from '@tehqeqat/core';
import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Chip, Group, Icon, SectionTitle, UrduText, type IconName } from '@/components/ui/primitives';
import { useBooks, useChapterSamples, useContentInfo, useNarrators } from '@/hooks/queries';
import { formatNumber, type MessageKey } from '@/i18n';
import { useColors, useT } from '@/providers/app-providers';
import { radius, smoothCorners, space } from '@/theme/tokens';

const CHAPTER_SAMPLES = 4;
const NARRATOR_SAMPLES = 8;

/** The website's home, below the search field: counts, its six cards, chapters with a narration, a few narrators. */
export function HomeSections({ onSearch }: { onSearch: () => void }) {
  const { t, lang } = useT();
  const { colors } = useColors();
  const info = useContentInfo();
  const books = useBooks();
  const samples = useChapterSamples();
  const narrators = useNarrators();
  // A new pick each time the screen is opened, as the website does on each visit.
  const [seed] = useState(() => Date.now());
  const chapterPick = useMemo(() => pickSample(samples.data ?? [], CHAPTER_SAMPLES, seed), [samples.data, seed]);
  const narratorPick = useMemo(() => pickSample(narrators.data ?? [], NARRATOR_SAMPLES, seed + 1), [narrators.data, seed]);
  const parts = books.data?.filter((b) => b.is_series).length;

  const stats: { key: MessageKey; value: number | undefined }[] = [
    { key: 'home.statHadith', value: info.data?.counts.hadith },
    { key: 'home.statParts', value: parts },
    { key: 'home.statBooks', value: info.data?.counts.books },
    { key: 'home.statNarrators', value: info.data?.counts.narrators },
  ];
  const cards: { key: MessageKey; icon: IconName; go: () => void }[] = [
    { key: 'home.cardSearch', icon: { ios: 'magnifyingglass', android: 'search', web: 'search' }, go: onSearch },
    { key: 'home.cardAll', icon: { ios: 'list.bullet', android: 'list', web: 'list' }, go: () => router.navigate('/all') },
    {
      key: 'home.cardChapters',
      icon: { ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' },
      go: () => router.navigate({ pathname: '/all', params: { view: 'chapters' } } as Href),
    },
    { key: 'home.cardNarrators', icon: { ios: 'person.2', android: 'groups', web: 'groups' }, go: () => router.navigate('/narrators') },
    { key: 'home.cardLibrary', icon: { ios: 'books.vertical', android: 'library_books', web: 'library_books' }, go: () => router.navigate('/books') },
    { key: 'home.cardAbout', icon: { ios: 'info.circle', android: 'info', web: 'info' }, go: () => router.push('/about') },
  ];

  return (
    <>
      <View style={styles.stats}>
        {stats.map((s) => (
          // One item for a screen reader: «۹۶۱ روایات», not the number and the word apart.
          <View
            key={s.key}
            accessible
            accessibilityLabel={s.value == null ? t(s.key) : `${formatNumber(lang, s.value)} ${t(s.key)}`}
            style={[styles.stat, { backgroundColor: colors.surface }]}>
            <AppText variant="title" weight="bold" color="primary" style={styles.tabular}>
              {s.value == null ? '—' : formatNumber(lang, s.value)}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {t(s.key)}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.cards}>
        {cards.map((c) => (
          <Pressable
            key={c.key}
            onPress={c.go}
            accessibilityRole="button"
            style={({ pressed }) => [styles.card, { backgroundColor: pressed ? colors.surfaceSunken : colors.surface }]}>
            <Icon name={c.icon} size={22} color="primary" />
            <AppText weight="bold" style={styles.flex}>
              {t(c.key)}
            </AppText>
          </Pressable>
        ))}
      </View>

      {chapterPick.length > 0 ? (
        <>
          <SectionTitle>{t('home.chapterSamples')}</SectionTitle>
          <Group>
            {chapterPick.map((c, i) => (
              <Pressable
                key={c.chapterSlug}
                onPress={() => router.push({ pathname: '/hadith/[slug]', params: { slug: c.slug } })}
                accessibilityRole="button"
                accessibilityLabel={`${c.chapterName}: ${c.title}`}
                style={({ pressed }) => [
                  styles.sample,
                  pressed && { backgroundColor: colors.surfaceSunken },
                  i < chapterPick.length - 1 && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth },
                ]}>
                <AppText variant="caption" color="primary" weight="bold">
                  {c.chapterName}
                </AppText>
                <UrduText numberOfLines={2}>{c.title}</UrduText>
              </Pressable>
            ))}
          </Group>
        </>
      ) : null}

      {narratorPick.length > 0 ? (
        <>
          <SectionTitle>{t('home.narratorSamples')}</SectionTitle>
          <View style={styles.chips}>
            {narratorPick.map((n) => (
              <Chip key={n.slug} label={n.name} onPress={() => router.push({ pathname: '/narrators/[slug]', params: { slug: n.slug } })} />
            ))}
          </View>
        </>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabular: { fontVariant: ['tabular-nums'] },
  stats: { flexDirection: 'row', gap: space.sm },
  stat: { flex: 1, alignItems: 'center', paddingVertical: space.md, borderRadius: radius.md, gap: space.xxs, ...smoothCorners },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  card: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    minHeight: 56,
    borderRadius: radius.md,
    ...smoothCorners,
  },
  sample: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.xxs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
});
