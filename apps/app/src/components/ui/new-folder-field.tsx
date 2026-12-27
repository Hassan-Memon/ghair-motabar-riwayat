import { createFolder } from '@tehqeqat/core';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useInvalidateUser } from '@/hooks/queries';
import { useDb, useT } from '@/providers/app-providers';
import { space } from '@/theme/tokens';

import { FilterField } from './filter-field';
import { Button } from './primitives';

/** Names and makes a folder, then hands its id back. */
export function NewFolderField({ onCreated }: { onCreated: (id: number) => void | Promise<void> }) {
  const { t } = useT();
  const { user } = useDb();
  const invalidate = useInvalidateUser();
  const [name, setName] = useState('');
  const create = async () => {
    const id = await createFolder(user, name);
    if (id === null) return;
    setName('');
    await onCreated(id);
    await invalidate();
  };
  return (
    <View style={styles.row}>
      <View style={styles.field}>
        <FilterField value={name} onChangeText={setName} placeholder={t('saved.newFolder')} />
      </View>
      <Button label={t('saved.create')} onPress={() => void create()} disabled={!name.trim()} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  field: { flex: 1, minWidth: 0 },
});
