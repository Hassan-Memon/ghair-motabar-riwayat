import { Host, Switch } from '@expo/ui';
import { getState, STATE_KEYS, type Language } from '@tehqeqat/core';
import Constants from 'expo-constants';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Group, ListRow, ScreenScroll, SectionTitle, Segmented } from '@/components/ui/primitives';
import { ReadingSettings } from '@/components/ui/reading-settings';
import type { RefreshResult } from '@/features/content/refresh';
import { useContentInfo } from '@/hooks/queries';
import { formatDate, type MessageKey } from '@/i18n';
import { useColors, useDb, useSettings, useT } from '@/providers/app-providers';
import { space } from '@/theme/tokens';

const RESULT_MESSAGE: Record<RefreshResult, MessageKey> = {
  skipped: 'settings.upToDate',
  current: 'settings.upToDate',
  staged: 'settings.updated',
  'waiting-wifi': 'settings.waitingWifi',
  'app-update': 'settings.appUpdate',
  failed: 'settings.checkFailed',
};

export default function SettingsScreen() {
  const { t, lang } = useT();
  const { colors, dark } = useColors();
  const { settings, update } = useSettings();
  const { supportsRefresh, checkNow, user } = useDb();
  const info = useContentInfo();
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const onCheck = async () => {
    setChecking(true);
    setMessage(null);
    try {
      const r = await checkNow();
      const state = await getState(user);
      setMessage(t(RESULT_MESSAGE[r], { date: formatDate(lang, state[STATE_KEYS.installedBuiltAt] ?? null) }));
    } finally {
      setChecking(false);
    }
  };

  return (
    <ScreenScroll>
      <SectionTitle>{t('settings.language')}</SectionTitle>
      <Segmented<'system' | Language>
        value={settings.language ?? 'system'}
        onChange={(v) => update('language', v === 'system' ? null : v)}
        options={[
          { value: 'system', label: t('settings.languageSystem') },
          { value: 'ur', label: 'اردو' },
          { value: 'ar', label: 'العربية' },
          { value: 'en', label: 'English' },
        ]}
      />

      <ReadingSettings />

      <SectionTitle>{t('settings.content')}</SectionTitle>
      <Group>
        <ListRow label={t('settings.builtAt')} detail={formatDate(lang, info.data?.builtAt ?? null)} />
        <ListRow
          label={info.data ? t('settings.counts', info.data.counts) : '—'}
          last={!supportsRefresh}
        />
        {supportsRefresh ? (
          <ListRow
            label={t('settings.allowCellular')}
            last
            trailing={
              <Host matchContents colorScheme={dark ? 'dark' : 'light'} seedColor={colors.primary}>
                <Switch value={settings.allowCellular} onValueChange={(v) => update('allowCellular', v)} />
              </Host>
            }
          />
        ) : null}
      </Group>
      {supportsRefresh ? (
        <View style={styles.check}>
          <Button
            label={checking ? t('settings.checking') : t('settings.checkNow')}
            onPress={() => void onCheck()}
            disabled={checking}
            kind="soft"
          />
          {message ? (
            <AppText variant="caption" color="textSecondary" style={styles.center}>
              {message}
            </AppText>
          ) : null}
        </View>
      ) : (
        <AppText variant="caption" color="textMuted">
          {t('settings.notOnWeb')}
        </AppText>
      )}

      <SectionTitle>{t('settings.app')}</SectionTitle>
      <Group>
        <ListRow label={t('settings.version', { version: Constants.expoConfig?.version ?? '1.0.0' })} last />
      </Group>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  check: { gap: space.sm },
  center: { textAlign: 'center' },
});
