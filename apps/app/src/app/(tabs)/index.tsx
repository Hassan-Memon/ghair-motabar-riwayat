import { dayNumber, RULING_FILTERS } from '@tehqeqat/core';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BookRail } from '@/components/hadith/book-shelf';
import { RulingTag } from '@/components/hadith/ruling-tag';
import { Shamsa } from '@/components/hadith/shamsa';
import { TopicGrid } from '@/components/hadith/topic-grid';
import { AppText, Card, Icon, IconButton, ScreenScroll, SectionTitle, UrduText } from '@/components/ui/primitives';
import { TabHeader } from '@/components/ui/tab-header';
import { DesktopUpdateBanner } from '@/features/desktop/update-banner';
import { setSearchFilters, setSearchQuery } from '@/features/search/filters';
import { openSearch } from '@/features/shortcuts/shortcuts';
import { useAnnouncements, useBooks, useLastRead, useNarrationOfDay, useRulingCounts } from '@/hooks/queries';
import { formatDate, formatNumber } from '@/i18n';
import { useColors, useDb, useT } from '@/providers/app-providers';
import { radius, rulingColor, smoothCorners, space } from '@/theme/tokens';

export default function HomeScreen() {
  const { t, lang } = useT();
  const { colors } = useColors();
  const { justUpdated, dismissUpdated } = useDb();
  const announcements = useAnnouncements();
  const books = useBooks();

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <TabHeader
        title={t('appName')}
        action={
          <IconButton
            icon={{ ios: 'gearshape', android: 'settings', web: 'settings' }}
            label={t('home.settings')}
            color="text"
            onPress={() => router.push('/more')}
          />
        }
      />
      <ScreenScroll contentContainerStyle={styles.page}>
        <Pressable
          onPress={openSearch}
          accessibilityRole="search"
          accessibilityLabel={t('search.placeholderWide')}
          style={({ pressed }) => [styles.find, { backgroundColor: pressed ? colors.surfaceSunken : colors.surface }]}>
          <Icon name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} color="textMuted" />
          <AppText color="textMuted">{t('search.placeholderWide')}</AppText>
        </Pressable>
        <DesktopUpdateBanner />
        {justUpdated ? (
          <Card style={{ backgroundColor: colors.primarySoft }}>
            <AppText color="primarySoftText">{t('common.updatedBanner', { date: formatDate(lang, justUpdated) })}</AppText>
            <Pressable onPress={dismissUpdated} accessibilityRole="button" hitSlop={8}>
              <AppText color="primary">{t('common.dismiss')}</AppText>
            </Pressable>
          </Card>
        ) : null}
        <Today />
        <ContinueReading />
        <SectionTitle action={<More label={t('all.allBooks')} onPress={() => router.navigate('/books')} />}>{t('books.title')}</SectionTitle>
        <BookRail books={books.data ?? []} />
        <Rulings />
        <SectionTitle
          action={<More label={t('home.allTopics')} onPress={() => router.navigate({ pathname: '/books', params: { view: 'topics' } })} />}>
          {t('home.topics')}
        </SectionTitle>
        <TopicGrid max={6} />
        {announcements.data?.map((a) => (
          <Card key={a.id} style={styles.announcement}>
            <Icon name={{ ios: 'megaphone', android: 'campaign', web: 'campaign' }} size={18} color="primary" />
            <AppText variant="caption" color="textSecondary" style={styles.flex}>
              {a.text}
            </AppText>
          </Card>
        ))}
      </ScreenScroll>
    </View>
  );
}

function More({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={10}>
      <AppText variant="caption" color="primary">
        {label}
      </AppText>
    </Pressable>
  );
}

/** «آج کی روایت»: never without its ruling, since every narration here is one that is not established. */
function Today() {
  const { t } = useT();
  const { colors } = useColors();
  const [day, setDay] = useState(() => dayNumber(new Date()));
  // The app may stay open past midnight.
  useFocusEffect(useCallback(() => setDay(dayNumber(new Date())), []));
  const item = useNarrationOfDay(day).data;
  if (!item) return null;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/hadith/[slug]', params: { slug: item.slug } })}
      accessibilityRole="button"
      accessibilityLabel={[t('home.today'), item.title, item.hukm].filter(Boolean).join('۔ ')}
      style={({ pressed }) => [styles.today, { backgroundColor: colors.hero }, pressed && styles.pressed]}>
      <Shamsa size={250} color={colors.heroAccent} opacity={0.4} style={styles.ornament} />
      <AppText color="heroAccent">{t('home.today')}</AppText>
      <UrduText size="headline" color="heroText" numberOfLines={5} style={styles.todayTitle}>
        {item.title}
      </UrduText>
      <RulingTag ruling={item.ruling} onHero />
    </Pressable>
  );
}

function ContinueReading() {
  const { t } = useT();
  const { colors } = useColors();
  const item = useLastRead().data;
  if (!item) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('search.continue')}: ${item.title}`}
      onPress={() => router.push({ pathname: '/hadith/[slug]', params: { slug: item.slug, resume: '1' } })}
      style={({ pressed }) => [styles.resume, { backgroundColor: colors.primarySoft }, pressed && styles.pressed]}>
      <View style={styles.flex}>
        <AppText variant="caption" color="primarySoftText">
          {t('search.continue')}
        </AppText>
        <UrduText numberOfLines={1}>{item.title}</UrduText>
      </View>
      <Icon name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }} size={18} color="primary" />
    </Pressable>
  );
}

/** How the rulings divide the narrations: one bar, and a row for each that opens its list. */
function Rulings() {
  const { t, lang } = useT();
  const { colors } = useColors();
  const counts = useRulingCounts().data;
  const shown = RULING_FILTERS.filter((r) => counts?.[r]);
  if (!counts || shown.length === 0) return null;
  return (
    <View>
      <SectionTitle>{t('home.rulings')}</SectionTitle>
      <View style={styles.bar} accessible={false} importantForAccessibility="no-hide-descendants">
        {shown.map((r) => (
          <View key={r} style={{ flex: counts[r], backgroundColor: colors[rulingColor(r)] }} />
        ))}
      </View>
      {shown.map((r, i) => (
        <Pressable
          key={r}
          accessibilityRole="button"
          accessibilityLabel={`${t(`ruling.${r}`)}، ${t('all.count', { count: counts[r]! })}`}
          onPress={() => {
            setSearchQuery('');
            setSearchFilters({ ruling: r });
            router.navigate('/search');
          }}
          style={({ pressed }) => [
            styles.ruling,
            i < shown.length - 1 && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth },
            pressed && styles.pressed,
          ]}>
          <View style={[styles.swatch, { backgroundColor: colors[rulingColor(r)] }]} />
          <AppText style={styles.flex}>{t(`ruling.${r}`)}</AppText>
          <AppText variant="title" color={rulingColor(r)}>
            {formatNumber(lang, counts[r]!)}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  page: { paddingTop: space.xs, gap: space.md },
  pressed: { opacity: 0.8 },
  find: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 54, paddingHorizontal: space.lg, borderRadius: radius.lg, ...smoothCorners },
  today: { overflow: 'hidden', borderRadius: radius.xl, padding: space.xl, gap: space.sm, ...smoothCorners },
  todayTitle: { marginTop: space.xl },
  ornament: { end: -118, top: -128 },
  resume: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.lg, ...smoothCorners },
  bar: { flexDirection: 'row', gap: 3, height: 16, borderRadius: radius.sm, overflow: 'hidden', marginVertical: space.sm },
  ruling: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 52 },
  swatch: { width: 12, height: 12, borderRadius: 4 },
  announcement: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
