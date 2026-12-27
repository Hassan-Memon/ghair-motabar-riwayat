import { addRecentSearch, clearRecentSearches, normalize } from '@tehqeqat/core';
import { router } from 'expo-router';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { HadithList } from '@/components/hadith/hadith-list';
import { RulingChips } from '@/components/hadith/ruling-chips';
import { AppText, Chip, Icon, IconButton, ListRow, SectionTitle } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { TabHeader } from '@/components/ui/tab-header';
import { setSearchFilters, setSearchQuery, useSearchFilters, useSearchQuery } from '@/features/search/filters';
import { useSearchFocusRequest } from '@/features/shortcuts/shortcuts';
import {
  useChapterNames,
  useChapters,
  useHadithList,
  useInvalidateUser,
  useNarratorSearch,
  useRecentSearches,
  useRulingCounts,
  useSearch,
} from '@/hooks/queries';
import { useColors, useDb, useT } from '@/providers/app-providers';
import { formatNumber, listSeparator } from '@/i18n';
import { fontFamily, lineHeightFactor, maxFontScale, radius, space } from '@/theme/tokens';

// The website's example queries.
const EXAMPLES = ['نماز', 'روزہ', 'درود', 'جمعہ'];

export default function SearchScreen() {
  const { t, lang } = useT();
  const { colors } = useColors();
  const { user } = useDb();
  const text = useSearchQuery();
  const setText = setSearchQuery;
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  // `/` or Ctrl+K on desktop: focus the field and select what is in it.
  useSearchFocusRequest(
    useCallback(() => {
      inputRef.current?.focus();
      (inputRef.current as unknown as { select?: () => void } | null)?.select?.();
    }, []),
  );
  const query = useDeferredValue(text);
  const filters = useSearchFilters();
  const search = useSearch(query, filters);
  const narrators = useNarratorSearch(query);
  const recent = useRecentSearches();
  const chapterNames = useChapterNames();
  const invalidateUser = useInvalidateUser();
  const active = query.trim().length > 0;
  // Nothing typed: every narration, narrowed by the filters, like the website's «تمام روایات».
  const browse = useHadithList(filters, !active);
  const rulingCounts = useRulingCounts();
  const chapters = useChapters();
  // Chapters whose name holds every word typed.
  const matchedChapters = useMemo(() => {
    const words = normalize(query).split(' ').filter(Boolean);
    if (words.length === 0) return [];
    return (chapters.data ?? []).filter((c) => words.every((w) => normalize(c.name).includes(w))).slice(0, 3);
  }, [chapters.data, query]);
  const setRuling = (ruling: string | undefined) => setSearchFilters({ ...filters, ruling });
  const list = active ? search : browse;

  // Remember a query once the reader pauses on it.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const id = setTimeout(() => {
      void addRecentSearch(user, q).then(invalidateUser);
    }, 1500);
    return () => clearTimeout(id);
  }, [query, user, invalidateUser]);

  const filterLabel = [filters.book, filters.chapter ? chapterNames.data?.[filters.chapter] : null]
    .filter(Boolean)
    .join(listSeparator(lang));

  const fresh = !active && !filterLabel && !filters.ruling;
  const header = (
    <View style={styles.headerStack}>
      <RulingChips counts={active ? search.data?.rulingCounts : rulingCounts.data} selected={filters.ruling} onSelect={setRuling} />
      {filterLabel ? (
        <View style={styles.filterRow}>
          <Chip label={filterLabel} selected onPress={() => router.push('/search-filters')} />
          <Chip label={t('search.clearFilters')} onPress={() => setSearchFilters({})} />
        </View>
      ) : null}
      {active && (matchedChapters.length > 0 || narrators.data?.length) ? (
        <View>
          {matchedChapters.map((c) => (
            <ListRow
              key={c.id}
              icon={{ ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' }}
              label={c.name}
              detail={t('all.count', { count: c.count })}
              onPress={() => router.push({ pathname: '/chapters/[slug]', params: { slug: c.slug } })}
            />
          ))}
          {narrators.data?.map((n) => (
            <ListRow
              key={n.slug}
              icon={{ ios: 'person', android: 'person', web: 'person' }}
              label={n.name}
              onPress={() => router.push({ pathname: '/narrators/[slug]', params: { slug: n.slug } })}
            />
          ))}
        </View>
      ) : null}
      {fresh ? (
        <>
          <SectionTitle
            action={
              recent.data?.length ? (
                <Pressable onPress={() => void clearRecentSearches(user).then(invalidateUser)} accessibilityRole="button" hitSlop={10}>
                  <AppText variant="caption" color="primary">
                    {t('search.clearRecent')}
                  </AppText>
                </Pressable>
              ) : null
            }>
            {recent.data?.length ? t('search.recent') : t('search.examples')}
          </SectionTitle>
          <View style={styles.filterRow}>
            {(recent.data?.length ? recent.data : EXAMPLES).map((e) => (
              <Chip key={e} label={e} onPress={() => setText(e)} />
            ))}
          </View>
        </>
      ) : null}
      {active && search.data?.total ? (
        <AppText variant="caption" color="textSecondary">
          {search.data.level === 3 ? t('search.closeMatches') : t('search.results', { count: search.data.total })}
        </AppText>
      ) : !active && browse.data ? (
        <SectionTitle action={<AppText color="primary">{formatNumber(lang, browse.data.length)}</AppText>}>
          {filters.ruling || filterLabel ? t('all.narrations') : t('all.title')}
        </SectionTitle>
      ) : null}
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <TabHeader
        title={t('search.title')}
        action={
          <IconButton
            icon={{ ios: 'line.3.horizontal.decrease.circle', android: 'tune', web: 'tune' }}
            label={t('search.filters')}
            onPress={() => router.push('/search-filters')}
          />
        }>
        <View style={[styles.inputWrap, { backgroundColor: colors.surface }]}>
          <Icon name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={18} color="textMuted" />
          <TextInput
            ref={inputRef}
            maxFontSizeMultiplier={maxFontScale}
            value={text}
            onChangeText={setText}
            placeholder={t('search.placeholderWide')}
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            accessibilityLabel={t('search.placeholderWide')}
            onSubmitEditing={() => void addRecentSearch(user, text).then(invalidateUser)}
            style={[styles.input, lang === 'en' && styles.inputLatin, styles.noOutline, { color: colors.text }]}
          />
          {text ? (
            <IconButton
              icon={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
              label={t('common.close')}
              color="textMuted"
              onPress={() => setText('')}
            />
          ) : null}
        </View>
      </TabHeader>
      <HadithList
        items={active ? search.data?.hits : browse.data}
        loading={list.isPending}
        error={list.error}
        onRetry={() => void list.refetch()}
        tokens={active ? search.data?.tokens : undefined}
        query={active ? query.trim() : undefined}
        header={header}
        empty={
          active ? (
            <EmptyState
              icon={{ ios: 'text.magnifyingglass', android: 'search_off', web: 'search_off' }}
              title={t('search.noResults', { query: query.trim() })}
              hint={t('search.noResultsHint')}
            />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerStack: { gap: space.md, marginBottom: space.xs },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radius.lg,
    minHeight: 54,
    paddingStart: space.lg,
    paddingEnd: space.xs,
    marginTop: space.sm,
  },
  input: {
    flex: 1,
    fontFamily: fontFamily.mehr,
    fontSize: 18,
    lineHeight: 18 * lineHeightFactor.mehr,
    paddingVertical: space.sm,
    writingDirection: 'rtl',
  },
  // Mehr has no Latin glyphs: an English placeholder in it loses its spaces.
  inputLatin: { fontFamily: undefined, lineHeight: undefined },
  // The field's own border shows focus; the browser outline would draw a second box inside it.
  noOutline: Platform.select({ web: { outlineStyle: 'none' } as object, default: {} }),
});
