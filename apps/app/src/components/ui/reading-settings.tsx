import { Host, Slider } from '@expo/ui';
import { TEXT_SCALE_MAX, TEXT_SCALE_MIN } from '@tehqeqat/core';
import { Platform, StyleSheet } from 'react-native';

import { useColors, useSettings, useT } from '@/providers/app-providers';

import { Card, SectionTitle, Segmented, UrduText } from './primitives';

/** Theme, Urdu face and text size: in Settings, and in the reader's «متن» sheet. */
export function ReadingSettings() {
  const { t } = useT();
  const { colors, dark } = useColors();
  const { settings, update } = useSettings();
  return (
    <>
      <SectionTitle>{t('settings.theme')}</SectionTitle>
      <Segmented
        value={settings.theme}
        onChange={(v) => update('theme', v)}
        options={[
          { value: 'system', label: t('settings.themeSystem') },
          { value: 'light', label: t('settings.themeLight') },
          { value: 'paper', label: t('settings.themePaper') },
          { value: 'dark', label: t('settings.themeDark') },
        ]}
      />
      <SectionTitle>{t('settings.font')}</SectionTitle>
      <Segmented
        value={settings.urduFont}
        onChange={(v) => update('urduFont', v)}
        options={[
          { value: 'jameel', label: t('settings.fontJameel') },
          { value: 'mehr', label: t('settings.fontMehr') },
        ]}
      />
      <SectionTitle>{t('settings.textSize')}</SectionTitle>
      <Card>
        <UrduText scaled size="reading">
          {t('settings.preview')}
        </UrduText>
        <Host
          matchContents={{ vertical: true }}
          colorScheme={dark ? 'dark' : 'light'}
          seedColor={colors.primary}
          // The browser's slider fills from the left whatever the page's direction.
          layoutDirection={Platform.OS === 'web' ? 'leftToRight' : undefined}
          style={styles.host}>
          <Slider
            value={settings.textScale}
            min={TEXT_SCALE_MIN}
            max={TEXT_SCALE_MAX}
            step={0.1}
            onValueChange={(v) => update('textScale', Math.round(v * 10) / 10)}
          />
        </Host>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({ host: { width: '100%' } });
