import { router, useLocalSearchParams } from 'expo-router';

import { Group, ListRow, ScreenScroll } from '@/components/ui/primitives';
import { ListSkeleton } from '@/components/ui/states';
import { requestJump } from '@/features/reader/jump';
import { useHadith } from '@/hooks/queries';
import { useT } from '@/providers/app-providers';

/** Sheet: the research's headings; one tap goes there. */
export default function ContentsScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t } = useT();
  const sections = useHadith(slug).data?.sectionBlocks;
  if (!sections) return <ListSkeleton rows={3} />;
  return (
    <ScreenScroll>
      <Group>
        {sections.map((s, i) => (
          <ListRow
            key={i}
            label={s.heading || t('hadith.section', { n: i + 1 })}
            last={i === sections.length - 1}
            onPress={() => {
              requestJump(slug, i);
              router.back();
            }}
          />
        ))}
      </Group>
    </ScreenScroll>
  );
}
