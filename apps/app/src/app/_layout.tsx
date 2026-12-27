import '@/features/content/backgroundTask';

import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { ErrorState } from '@/components/ui/states';
import { useGlobalShortcuts } from '@/features/shortcuts/shortcuts';
import { AppProviders, useColors, useT } from '@/providers/app-providers';
import { startupFonts } from '@/theme/fonts';
import { fontFamily } from '@/theme/tokens';

void SplashScreen.preventAutoHideAsync();

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  // The app is right-to-left in every language: the content is Urdu and Arabic.
  document.documentElement.dir = 'rtl';
}

// React Native Web mirrors `start` and `end` styles from this prop, not from the document's direction.
const webDirection = Platform.OS === 'web' ? { dir: 'rtl' as const } : null;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(startupFonts);
  const ready = fontsLoaded || !!fontError;

  return (
    <AppProviders
      fallback={({ error, retry }) => {
        if (error) {
          void SplashScreen.hideAsync();
          return <ErrorState onRetry={retry} message={error.message} />;
        }
        return <Loading />;
      }}>
      {ready ? (
        <View style={styles.root} {...webDirection}>
          <AppStack />
        </View>
      ) : (
        <Loading />
      )}
    </AppProviders>
  );
}

function Loading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator />
    </View>
  );
}

function AppStack() {
  const { colors, dark } = useColors();
  const { t, lang } = useT();

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  useGlobalShortcuts(useCallback(() => router.navigate('/search'), []));

  const navTheme = useMemo(() => {
    const base = dark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.background,
        text: colors.text,
        border: colors.separator,
      },
    };
  }, [dark, colors]);

  const headerFont =
    lang === 'en' ? {} : { fontFamily: lang === 'ar' ? fontFamily.arabicFallback : fontFamily.mehr };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          headerTitleStyle: { ...headerFont, color: colors.text },
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          headerBackButtonDisplayMode: 'minimal',
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t('appName') }} />
        <Stack.Screen name="hadith/[slug]" options={{ title: '' }} />
        <Stack.Screen
          name="footnote"
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [0.45, 0.9],
            sheetGrabberVisible: true,
            title: t('hadith.references'),
          }}
        />
        <Stack.Screen
          name="search-filters"
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [0.6, 0.95],
            sheetGrabberVisible: true,
            title: t('search.filters'),
          }}
        />
        <Stack.Screen
          name="contents"
          options={{ presentation: 'formSheet', sheetAllowedDetents: [0.5, 0.95], sheetGrabberVisible: true, title: t('hadith.contents') }}
        />
        <Stack.Screen
          name="text-options"
          options={{ presentation: 'formSheet', sheetAllowedDetents: [0.65, 0.95], sheetGrabberVisible: true, title: t('settings.textSize') }}
        />
        <Stack.Screen
          name="save"
          options={{ presentation: 'formSheet', sheetAllowedDetents: [0.5, 0.95], sheetGrabberVisible: true, title: t('reader.saved') }}
        />
        <Stack.Screen
          name="note"
          options={{ presentation: 'formSheet', sheetAllowedDetents: [0.6, 0.95], sheetGrabberVisible: true, title: t('note.title') }}
        />
        <Stack.Screen name="scan" options={{ presentation: 'modal', title: '' }} />
        <Stack.Screen name="books/[book]" options={{ title: t('books.title') }} />
        <Stack.Screen name="chapters/[slug]" options={{ title: t('all.chapters') }} />
        <Stack.Screen name="narrators/[slug]" options={{ title: t('narrators.title') }} />
        <Stack.Screen name="sources/index" options={{ title: t('sources.title') }} />
        <Stack.Screen name="sources/[name]" options={{ title: t('sources.title') }} />
        <Stack.Screen name="topics/[name]" options={{ title: t('home.topics') }} />
        <Stack.Screen name="more" options={{ title: t('more.title') }} />
        <Stack.Screen name="history" options={{ title: t('history.title') }} />
        <Stack.Screen name="library" options={{ title: t('library.title') }} />
        <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
        <Stack.Screen name="about" options={{ title: t('about.title') }} />
        <Stack.Screen name="+not-found" options={{ title: t('common.notFound') }} />
      </Stack>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
