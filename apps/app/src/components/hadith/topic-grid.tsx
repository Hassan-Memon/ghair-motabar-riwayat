import { groupTopics, type Topic } from '@tehqeqat/core';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, UrduText } from '@/components/ui/primitives';
import { useChapters } from '@/hooks/queries';
import { useColors, useT } from '@/providers/app-providers';
import { radius, smoothCorners, space } from '@/theme/tokens';

function openTopic(topic: Topic) {
  // A topic with one chapter opens it; a list of one would only be a step in the way.
  if (topic.chapters.length === 1) {
    router.push({ pathname: '/chapters/[slug]', params: { slug: topic.chapters[0]!.slug } });
  } else router.push({ pathname: '/topics/[name]', params: { name: topic.name } });
}

/** The website's chapter headings as tiles; `max` shows only the first few. */
export function TopicGrid({ max }: { max?: number }) {
  const { t } = useT();
  const { colors } = useColors();
  const chapters = useChapters();
  const topics = useMemo(() => groupTopics(chapters.data ?? []), [chapters.data]);
  return (
    <View style={styles.grid}>
      {topics.slice(0, max).map((topic) => (
        <Pressable
          key={topic.name}
          onPress={() => openTopic(topic)}
          accessibilityRole="button"
          accessibilityLabel={`${topic.name}، ${t('all.count', { count: topic.count })}`}
          style={({ pressed }) => [styles.tile, { backgroundColor: pressed ? colors.surfaceSunken : colors.surface }]}>
          <UrduText size="lead">{topic.name}</UrduText>
          <AppText variant="caption" color="textSecondary">
            {t('all.count', { count: topic.count })}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: {
    flexBasis: '45%',
    flexGrow: 1,
    minHeight: 92,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.lg,
    ...smoothCorners,
  },
});
