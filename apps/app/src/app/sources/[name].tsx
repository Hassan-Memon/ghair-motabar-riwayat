import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { HadithList } from '@/components/hadith/hadith-list';
import { AppText } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { useSource } from '@/hooks/queries';
import { useColors, useT } from '@/providers/app-providers';
import { useTypography } from '@/theme/typography';
import { maxFontScale, space, typeScale } from '@/theme/tokens';

/** One source and the narrations whose footnotes cite it, in the website's order. */
export default function SourceScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const { t } = useT();
  const { colors } = useColors();
  const { script } = useTypography();
  const source = useSource(name);

  return (
    <HadithList
      items={source.data?.items}
      loading={source.isPending}
      error={source.error}
      onRetry={() => void source.refetch()}
      header={
        <View style={styles.header}>
          <Text maxFontSizeMultiplier={maxFontScale} style={[script('arabic', typeScale.title), styles.title, { color: colors.text }]} accessibilityRole="header">
            {name}
          </Text>
          {source.data ? (
            <AppText variant="caption" color="textSecondary">
              {t('sources.cites', { count: source.data.count })}
            </AppText>
          ) : null}
        </View>
      }
      empty={<EmptyState icon={{ ios: 'books.vertical', android: 'menu_book', web: 'menu_book' }} title={t('common.notFound')} />}
    />
  );
}

const styles = StyleSheet.create({
  header: { gap: space.sm, marginBottom: space.sm },
  title: { writingDirection: 'rtl' },
});
