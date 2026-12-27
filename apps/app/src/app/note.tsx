import { setNote } from '@tehqeqat/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, TextInput } from 'react-native';

import { AppText, Button, ScreenScroll } from '@/components/ui/primitives';
import { ListSkeleton } from '@/components/ui/states';
import { useInvalidateUser, useNotes } from '@/hooks/queries';
import { useColors, useDb, useT } from '@/providers/app-providers';
import { fontFamily, lineHeightFactor, maxFontScale, radius, space } from '@/theme/tokens';

/** Sheet: the reader's own note on a narration. Saved when the sheet closes, however it closes. */
export default function NoteScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const notes = useNotes();
  if (!notes.data) return <ListSkeleton rows={1} />;
  return <Editor slug={slug} initial={notes.data.find((n) => n.slug === slug)?.text ?? ''} />;
}

function Editor({ slug, initial }: { slug: string; initial: string }) {
  const { t } = useT();
  const { colors } = useColors();
  const { user } = useDb();
  const invalidate = useInvalidateUser();
  const [text, setText] = useState(initial);
  const written = useRef(initial);
  const saved = useRef(initial);

  // While typing (the app may be closed from the switcher), and once more on the way out.
  useEffect(() => {
    const save = () => {
      if (written.current === saved.current) return;
      saved.current = written.current;
      void setNote(user, slug, written.current).then(invalidate);
    };
    const id = setInterval(save, 1000);
    return () => {
      clearInterval(id);
      save();
    };
  }, [user, slug, invalidate]);

  return (
    <ScreenScroll>
      <TextInput
        multiline
        maxFontSizeMultiplier={maxFontScale}
        value={text}
        onChangeText={(v) => {
          written.current = v;
          setText(v);
        }}
        placeholder={t('note.placeholder')}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t('note.title')}
        style={[styles.input, styles.noOutline, { backgroundColor: colors.surface, color: colors.text }]}
      />
      <AppText variant="caption" color="textSecondary">
        {t('note.private')}
      </AppText>
      <Button label={t('common.done')} onPress={() => router.back()} />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 150,
    borderRadius: radius.lg,
    padding: space.lg,
    fontFamily: fontFamily.mehr,
    fontSize: 18,
    lineHeight: 18 * lineHeightFactor.mehr,
    textAlignVertical: 'top',
    writingDirection: 'rtl',
  },
  noOutline: Platform.select({ web: { outlineStyle: 'none' } as object, default: {} }),
});
