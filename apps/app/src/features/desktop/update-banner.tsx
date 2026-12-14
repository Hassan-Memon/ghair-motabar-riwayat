import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card } from '@/components/ui/primitives';
import { useColors, useT } from '@/providers/app-providers';
import { space } from '@/theme/tokens';

import { useDesktopUpdate } from './update';

/** On the search home in the desktop app: a newer version is out, install it or not now. */
export function DesktopUpdateBanner() {
  const { t } = useT();
  const { colors } = useColors();
  const update = useDesktopUpdate();
  if (!update.version) return null;

  return (
    <Card style={{ backgroundColor: colors.primarySoft }}>
      <AppText color="primarySoftText">
        {update.state === 'failed'
          ? t('desktop.updateFailed')
          : t('desktop.updateAvailable', { version: update.version })}
      </AppText>
      <View style={styles.row}>
        <Button
          label={update.state === 'installing' ? t('desktop.installing') : t('desktop.install')}
          onPress={update.install}
          disabled={update.state === 'installing'}
        />
        {update.state === 'installing' ? null : (
          <Pressable onPress={update.dismiss} accessibilityRole="button">
            <AppText color="primary" weight="bold">
              {t('desktop.later')}
            </AppText>
          </Pressable>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg, flexWrap: 'wrap' },
});
