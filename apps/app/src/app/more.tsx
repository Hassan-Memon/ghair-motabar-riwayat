import { router } from 'expo-router';

import { Group, ListRow, ScreenScroll } from '@/components/ui/primitives';
import { useT } from '@/providers/app-providers';

export default function MoreScreen() {
  const { t } = useT();
  return (
      <ScreenScroll>
        <Group>
          <ListRow
            icon={{ ios: 'books.vertical', android: 'menu_book', web: 'menu_book' }}
            label={t('sources.title')}
            detail={t('more.sourcesHint')}
            onPress={() => router.push('/sources')}
          />
          <ListRow
            icon={{ ios: 'doc.richtext', android: 'picture_as_pdf', web: 'picture_as_pdf' }}
            label={t('more.library')}
            onPress={() => router.push('/library')}
            last
          />
        </Group>
        <Group>
          <ListRow
            icon={{ ios: 'gearshape', android: 'settings', web: 'settings' }}
            label={t('more.settings')}
            onPress={() => router.push('/settings')}
          />
          <ListRow
            icon={{ ios: 'info.circle', android: 'info', web: 'info' }}
            label={t('more.about')}
            onPress={() => router.push('/about')}
            last
          />
        </Group>
      </ScreenScroll>
  );
}
