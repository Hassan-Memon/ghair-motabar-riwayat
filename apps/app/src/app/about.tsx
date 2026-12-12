import { router } from 'expo-router';
import { CONTACT, ltr } from '@/lib/contact';
import { openExternal } from '@/lib/open-external';
import { AppText, Card, Group, ListRow, ScreenScroll, SectionTitle, UrduText } from '@/components/ui/primitives';
import { useChapters } from '@/hooks/queries';
import { useT } from '@/providers/app-providers';

const INTRO_CHAPTER = 'مقدمات-و-تعارف';

export default function AboutScreen() {
  const { t } = useT();
  const chapters = useChapters();
  const intro = chapters.data?.find((c) => c.slug === INTRO_CHAPTER);
  return (
    <ScreenScroll>
      <Card>
        <UrduText size="headline" color="primary">
          {t('appName')}
        </UrduText>
        <AppText>{t('about.body')}</AppText>
      </Card>
      <Group>
        {intro ? (
          <ListRow
            icon={{ ios: 'book', android: 'menu_book', web: 'menu_book' }}
            label={t('about.intro')}
            detail={intro.description ?? undefined}
            onPress={() => router.push({ pathname: '/chapters/[slug]', params: { slug: intro.slug } })}
          />
        ) : null}
        <ListRow
          icon={{ ios: 'globe', android: 'language', web: 'language' }}
          label={t('about.website')}
          detail="tehqeqatehadees.com"
          onPress={() => openExternal('https://tehqeqatehadees.com')}
          last
        />
      </Group>
      <SectionTitle>{t('about.contact')}</SectionTitle>
      <Group>
        <ListRow
          icon={{ ios: 'phone', android: 'call', web: 'call' }}
          label={t('about.contactName')}
          detail={ltr(CONTACT.phoneDisplay)}
          onPress={() => openExternal(`tel:${CONTACT.phone}`)}
        />
        <ListRow
          icon={{ ios: 'envelope', android: 'mail', web: 'mail' }}
          label={t('about.email')}
          detail={ltr(CONTACT.email)}
          onPress={() => openExternal(`mailto:${CONTACT.email}`)}
        />
        <ListRow
          icon={{ ios: 'text.bubble', android: 'feedback', web: 'feedback' }}
          label={t('about.feedback')}
          detail={t('about.feedbackHint')}
          onPress={() => openExternal(CONTACT.feedbackForm)}
          last
        />
      </Group>
      <AppText variant="caption" color="textMuted">
        {t('about.privacy')}
      </AppText>
    </ScreenScroll>
  );
}
