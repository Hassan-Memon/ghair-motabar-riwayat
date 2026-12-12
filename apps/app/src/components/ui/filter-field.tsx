import { Platform, StyleSheet, TextInput } from 'react-native';

import { useColors, useT } from '@/providers/app-providers';
import { fontFamily, lineHeightFactor, maxFontScale, radius, space } from '@/theme/tokens';

/** A text field that narrows a list already on screen (narrators, sources). */
export function FilterField({ value, onChangeText, placeholder }: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  const { lang } = useT();
  const { colors } = useColors();
  return (
    <TextInput
      maxFontSizeMultiplier={maxFontScale}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      accessibilityLabel={placeholder}
      style={[
        styles.input,
        lang === 'en' && styles.inputLatin,
        styles.noOutline,
        { backgroundColor: colors.surface, color: colors.text, borderColor: colors.separator },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    marginTop: space.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    fontFamily: fontFamily.mehr,
    fontSize: 17,
    lineHeight: 17 * lineHeightFactor.mehr,
    writingDirection: 'rtl',
  },
  inputLatin: { fontFamily: undefined, lineHeight: undefined },
  // The field's own border shows focus; the browser outline would draw a second box inside it.
  noOutline: Platform.select({ web: { outlineStyle: 'none' } as object, default: {} }),
});
