import { setInFolder, toggleBookmark } from '@tehqeqat/core';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { NewFolderField } from '@/components/ui/new-folder-field';
import { AppText, Button, Icon, ScreenScroll } from '@/components/ui/primitives';
import { useFolders, useInvalidateUser } from '@/hooks/queries';
import { useColors, useDb, useT } from '@/providers/app-providers';
import { space } from '@/theme/tokens';

/** Sheet for a saved narration: which folders it is in, or take it out of the saved ones. */
export default function SaveScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t } = useT();
  const { colors } = useColors();
  const { user } = useDb();
  const folders = useFolders();
  const invalidate = useInvalidateUser();
  const unsave = async () => {
    router.back();
    await toggleBookmark(user, slug);
    await invalidate();
  };
  return (
    <ScreenScroll>
      <AppText color="textSecondary">{t('saved.folderHint')}</AppText>
      <View>
        {folders.data?.map((f) => {
          const on = f.slugs.includes(slug);
          return (
            <Pressable
              key={f.id}
              onPress={() => void setInFolder(user, f.id, slug, !on).then(invalidate)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={f.name}
              style={[styles.row, { borderBottomColor: colors.separator }]}>
              <Icon name={{ ios: 'folder', android: 'folder', web: 'folder' }} color={on ? 'primary' : 'textMuted'} />
              <AppText style={styles.flex}>{f.name}</AppText>
              <Icon
                name={
                  on
                    ? { ios: 'checkmark.square.fill', android: 'check_box', web: 'check_box' }
                    : { ios: 'square', android: 'check_box_outline_blank', web: 'check_box_outline_blank' }
                }
                color={on ? 'primary' : 'textMuted'}
              />
            </Pressable>
          );
        })}
      </View>
      <NewFolderField onCreated={(id) => setInFolder(user, id, slug, true)} />
      <Button label={t('saved.unsave')} kind="soft" onPress={() => void unsave()} />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56, borderBottomWidth: StyleSheet.hairlineWidth },
  flex: { flex: 1 },
});
