import { toUrduDigits } from '@tehqeqat/core';
import { StyleSheet, Text, View } from 'react-native';

import { useT } from '@/providers/app-providers';
import { bindings, elevation, fontFamily, lineHeightFactor, palette, radius } from '@/theme/tokens';

import { Shamsa } from './shamsa';

/** A book drawn as a bound volume. `index` is its place in the website's order, which gives its colour. */
export function BookCover({ index, volume, width }: { index: number; volume: number | null; width: number }) {
  const { t } = useT();
  const height = width / 0.72;
  const face = (size: number) => ({ fontFamily: fontFamily.mehr, fontSize: size, lineHeight: size * lineHeightFactor.mehr });
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.cover, elevation.book, { width, height, backgroundColor: bindings[index % bindings.length] }]}>
      <Shamsa size={width * 1.26} color={palette.light.heroAccent} opacity={0.34} style={{ top: (height - width * 1.26) / 2, start: -width * 0.13 }} />
      <View style={[styles.spine, { width: width * 0.07 }]} />
      {volume && width >= 80 ? (
        <Text allowFontScaling={false} style={[styles.text, face(width * 0.17)]}>
          {t('books.part')}
        </Text>
      ) : null}
      {volume ? (
        <Text allowFontScaling={false} style={[styles.text, face(width * 0.38)]}>
          {toUrduDigits(volume)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderStartStartRadius: radius.sm / 2,
    borderEndStartRadius: radius.sm / 2,
    borderStartEndRadius: radius.sm,
    borderEndEndRadius: radius.sm,
  },
  spine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.26)',
    borderEndWidth: 1,
    borderEndColor: 'rgba(255, 255, 255, 0.2)',
  },
  text: { color: palette.light.heroText },
});
