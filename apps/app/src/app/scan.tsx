import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';

import { EmptyState } from '@/components/ui/states';
import { aboutImages, aboutPage } from '@/features/about/content';
import { useColors, useT } from '@/providers/app-providers';

/**
 * One of About's scans (a تقریظ page) on its own, to read it: as wide as the screen, scrolling
 * down its length; a pinch zooms it on iPhone. The scans are bundled, so this works offline.
 */
export default function ScanScreen() {
  const { file } = useLocalSearchParams<{ file: string }>();
  const { colors } = useColors();
  const { t } = useT();
  const { width } = useWindowDimensions();
  const source = file ? aboutImages[file] : undefined;
  const image = [...aboutPage.endorsements.items.flatMap((e) => e.images), ...(aboutPage.cover ? [aboutPage.cover] : [])].find(
    (i) => i.file === file,
  );
  if (!source || !image) return <EmptyState icon={{ ios: 'photo', android: 'image', web: 'image' }} title={t('about.scanMissing')} />;
  return (
    <>
      <Stack.Screen options={{ title: image.alt }} />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        maximumZoomScale={4}
        minimumZoomScale={1}
        centerContent>
        <Image
          source={source}
          style={[styles.image, { width, aspectRatio: image.width / image.height }]}
          contentFit="contain"
          accessibilityLabel={image.alt}
          accessible
        />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  image: { alignSelf: 'center' },
});
