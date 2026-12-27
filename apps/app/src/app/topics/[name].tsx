import { groupTopics } from '@tehqeqat/core';
import { router, Stack, useLocalSearchParams } from 'expo-router';

import { Group, ListRow, ScreenScroll } from '@/components/ui/primitives';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { useChapters } from '@/hooks/queries';
import { useT } from '@/providers/app-providers';

/** The chapters under one of the website's headings. */
export default function TopicScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const { t } = useT();
  const chapters = useChapters();
  const topic = groupTopics(chapters.data ?? []).find((x) => x.name === name);
  return (
    <>
      <Stack.Screen options={{ title: name }} />
      {chapters.isPending ? (
        <ListSkeleton />
      ) : !topic ? (
        <EmptyState icon={{ ios: 'doc.questionmark', android: 'help', web: 'help' }} title={t('common.notFound')} />
      ) : (
        <ScreenScroll>
          <Group>
            {topic.chapters.map((c, i) => (
              <ListRow
                key={c.id}
                label={c.name}
                detail={t('all.count', { count: c.count })}
                last={i === topic.chapters.length - 1}
                onPress={() => router.push({ pathname: '/chapters/[slug]', params: { slug: c.slug } })}
              />
            ))}
          </Group>
        </ScreenScroll>
      )}
    </>
  );
}
