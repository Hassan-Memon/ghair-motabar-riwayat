import { deleteFolder } from '@tehqeqat/core';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { HadithCard } from '@/components/hadith/hadith-card';
import { HadithList } from '@/components/hadith/hadith-list';
import { NewFolderField } from '@/components/ui/new-folder-field';
import { AppText, Chip, IconButton, ListRow, SectionTitle } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { TabHeader } from '@/components/ui/tab-header';
import { useBookmarks, useFolders, useHistory, useInvalidateUser, useNotedHadith } from '@/hooks/queries';
import { confirm } from '@/lib/confirm';
import { useColors, useDb, useT } from '@/providers/app-providers';
import { space } from '@/theme/tokens';

const RECENT = 8;

/** The reader's own things: saved narrations in folders, notes, and what they opened lately. */
export default function SavedScreen() {
  const { t } = useT();
  const { colors } = useColors();
  const { user } = useDb();
  const marks = useBookmarks();
  const folders = useFolders();
  const noted = useNotedHadith();
  const history = useHistory();
  const invalidate = useInvalidateUser();
  const [chosen, setChosen] = useState<number | null>(null);
  const [naming, setNaming] = useState(false);
  const folder = folders.data?.find((f) => f.id === chosen) ?? null;

  const notes = useMemo(() => new Map((noted.data ?? []).map((n) => [n.slug, n.note])), [noted.data]);
  const known = useMemo(() => new Set((marks.data ?? []).map((m) => m.slug)), [marks.data]);
  const items = marks.data
    ?.filter((m) => !folder || folder.slugs.includes(m.slug))
    .map((m) => ({ ...m, note: notes.get(m.slug) }));
  const loose = (noted.data ?? []).filter((n) => !known.has(n.slug));
  const name = (label: string, count: number) => t('saved.count', { name: label, count });

  const remove = () => {
    if (!folder) return;
    confirm(t('saved.removeFolderAsk', { name: folder.name }), t('saved.removeFolder'), t('common.close'), () => {
      setChosen(null);
      void deleteFolder(user, folder.id).then(invalidate);
    });
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <TabHeader
        title={t('saved.title')}
        action={
          <IconButton
            icon={{ ios: 'folder.badge.plus', android: 'create_new_folder', web: 'create_new_folder' }}
            label={t('saved.newFolder')}
            onPress={() => setNaming((v) => !v)}
          />
        }>
        {naming ? (
          <NewFolderField
            onCreated={(id) => {
              setChosen(id);
              setNaming(false);
            }}
          />
        ) : null}
      </TabHeader>
      <HadithList
        items={items}
        loading={marks.isPending}
        error={marks.error}
        onRetry={() => void marks.refetch()}
        header={
          folders.data?.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
              <Chip label={name(t('saved.all'), marks.data?.length ?? 0)} selected={!folder} onPress={() => setChosen(null)} />
              {folders.data.map((f) => (
                <Chip
                  key={f.id}
                  label={name(f.name, f.slugs.filter((s) => known.has(s)).length)}
                  selected={folder?.id === f.id}
                  onPress={() => setChosen(f.id)}
                />
              ))}
            </ScrollView>
          ) : null
        }
        empty={
          <EmptyState
            icon={{ ios: 'bookmark', android: 'bookmark_border', web: 'bookmark_border' }}
            title={folder ? t('saved.folderEmpty') : t('bookmarks.empty')}
            hint={folder ? undefined : t('bookmarks.emptyHint')}
          />
        }
        footer={
          folder ? (
            <Pressable onPress={remove} accessibilityRole="button" style={styles.remove}>
              <AppText color="danger">{t('saved.removeFolder')}</AppText>
            </Pressable>
          ) : (
            <View>
              {loose.length > 0 ? <SectionTitle>{t('saved.notes')}</SectionTitle> : null}
              {loose.map((n) => (
                <HadithCard key={n.slug} item={n} />
              ))}
              {history.data?.length ? (
                <>
                  <SectionTitle
                    action={
                      <Pressable onPress={() => router.push('/history')} accessibilityRole="button" hitSlop={10}>
                        <AppText variant="caption" color="primary">
                          {t('saved.allHistory')}
                        </AppText>
                      </Pressable>
                    }>
                    {t('history.title')}
                  </SectionTitle>
                  {history.data.slice(0, RECENT).map((h, i, a) => (
                    <ListRow
                      key={h.slug}
                      icon={{ ios: 'clock', android: 'history', web: 'history' }}
                      label={h.title}
                      last={i === a.length - 1}
                      onPress={() => router.push({ pathname: '/hadith/[slug]', params: { slug: h.slug } })}
                    />
                  ))}
                </>
              ) : null}
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bleed: { marginHorizontal: -space.lg, flexGrow: 0 },
  chips: { gap: space.sm, paddingHorizontal: space.lg },
  remove: { alignSelf: 'center', padding: space.lg },
});
