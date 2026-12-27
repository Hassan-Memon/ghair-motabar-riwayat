/**
 * Every screen reads data through these hooks; they call @tehqeqat/core, never SQL.
 * Content keys include the snapshot generation so a swap refetches everything.
 */
import {
  chapterNames,
  countByRuling,
  getChapterBySlug,
  getContentInfo,
  getHadith,
  getNarrator,
  getNeighbours,
  getSource,
  isBookmarked,
  listAnnouncements,
  listBookmarks,
  listBooks,
  listChapters,
  listFiles,
  listFolders,
  listNotes,
  narrationOfDay,
  listOtherFiles,
  listHadithBySlugs,
  listHadithBySource,
  listHadithForDisplay,
  listHistory,
  listNarrators,
  listRecentSearches,
  listSources,
  parseRichText,
  richTextToPlain,
  searchHadith,
  searchNarrators,
  type DisplayListOptions,
  type SearchOptions,
} from '@tehqeqat/core';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { useDb } from '@/providers/app-providers';

export function useContentQuery<T>(key: readonly unknown[], fn: () => Promise<T>, enabled = true) {
  const { generation } = useDb();
  return useQuery({ queryKey: ['content', generation, ...key], queryFn: fn, enabled });
}

export function useSearch(query: string, opts: SearchOptions) {
  const { content, generation } = useDb();
  const q = query.trim();
  return useQuery({
    queryKey: ['content', generation, 'search', q, opts.book ?? null, opts.chapter ?? null, opts.ruling ?? null],
    queryFn: async () => {
      const result = await searchHadith(content, q, { ...opts, limit: 200 });
      const rows = await listHadithBySlugs(
        content,
        result.hits.map((h) => h.slug),
      );
      const bySlug = new Map(rows.map((r) => [r.slug, r]));
      return {
        ...result,
        hits: result.hits.map((h) => {
          const r = bySlug.get(h.slug);
          return { ...h, title: r?.title ?? h.title_text, hukm: r?.hukm ?? null, ruling: r?.ruling ?? null, page: r?.page ?? null };
        }),
      };
    },
    enabled: q.length > 0,
    placeholderData: keepPreviousData,
  });
}

export function useNarratorSearch(query: string) {
  const { content } = useDb();
  const q = query.trim();
  return useContentQuery(['narrator-search', q], () => searchNarrators(content, q, 5), q.length > 1);
}

export function useHadithList(opts: DisplayListOptions = {}, enabled = true) {
  const { content } = useDb();
  return useContentQuery(
    ['list', opts.book ?? null, opts.chapter ?? null, opts.narrator ?? null, opts.ruling ?? null],
    () => listHadithForDisplay(content, opts),
    enabled,
  );
}

/** The narrations before and after this one in its book. */
export function useNeighbours(slug: string) {
  const { content } = useDb();
  return useContentQuery(['neighbours', slug], () => getNeighbours(content, slug));
}

/** Narrations per ruling category; empty on a snapshot without categories. */
export function useRulingCounts() {
  const { content } = useDb();
  return useContentQuery(['ruling-counts'], () => countByRuling(content));
}

export function useHadith(slug: string, enabled = true) {
  const { content } = useDb();
  return useContentQuery(['hadith', slug], async () => {
    const h = await getHadith(content, slug);
    if (!h) return null;
    // Parse the Word HTML once per narration, off the render path.
    return {
      ...h,
      title: richTextToPlain(h.title_html),
      titleBlocks: parseRichText(h.title_html),
      hukmBlocks: parseRichText(h.hukm_html),
      sectionBlocks: h.sections.map((s) => ({
        heading: richTextToPlain(s.heading),
        blocks: parseRichText(s.content),
      })),
      referenceBlocks: parseRichText(h.references_html, 'arabic'),
      relatedTitles: await listHadithBySlugs(
        content,
        h.related.map((r) => r.slug),
      ),
    };
  }, enabled);
}

export function useBooks() {
  const { content } = useDb();
  return useContentQuery(['books'], () => listBooks(content));
}

export function useChapters() {
  const { content } = useDb();
  return useContentQuery(['chapters'], () => listChapters(content));
}

export function useChapter(slug: string) {
  const { content } = useDb();
  return useContentQuery(['chapter', slug], () => getChapterBySlug(content, slug));
}

export function useChapterNames() {
  const { content } = useDb();
  return useContentQuery(['chapter-names'], () => chapterNames(content));
}

export function useNarrators() {
  const { content } = useDb();
  return useContentQuery(['narrators'], () => listNarrators(content));
}

export function useNarrator(slug: string, enabled = true) {
  const { content } = useDb();
  return useContentQuery(['narrator', slug], async () => {
    const n = await getNarrator(content, slug);
    if (!n) return null;
    return {
      ...n,
      studyBlocks: (n.study?.sections ?? []).map((s) => ({
        heading: richTextToPlain(s.heading),
        blocks: parseRichText(s.content),
      })),
      referenceBlocks: parseRichText(n.study?.references_html, 'arabic'),
      relatedNarrators: (await listNarrators(content)).filter((x) => n.related.includes(x.slug)),
    };
  }, enabled);
}

/** The books cited in the footnotes; empty on snapshots built before sources existed. */
export function useSources() {
  const { content } = useDb();
  return useContentQuery(['sources'], () => listSources(content));
}

/** One source and the narrations that cite it; null when this snapshot does not have it. */
export function useSource(name: string) {
  const { content } = useDb();
  return useContentQuery(['source', name], async () => {
    const source = await getSource(content, name);
    return source ? { ...source, items: await listHadithBySource(content, name) } : null;
  });
}

export function useAnnouncements() {
  const { content } = useDb();
  return useContentQuery(['announcements'], () => listAnnouncements(content));
}

export function useFiles() {
  const { content } = useDb();
  return useContentQuery(['files'], () => listFiles(content));
}

/** The library's PDFs that are not a book's PDF (the books page's «دیگر»). */
export function useOtherFiles() {
  const { content } = useDb();
  return useContentQuery(['files', 'other'], () => listOtherFiles(content));
}

/** «آج کی روایت» for a day (`dayNumber`). */
export function useNarrationOfDay(day: number) {
  const { content } = useDb();
  return useContentQuery(['of-day', day], () => narrationOfDay(content, day));
}

export function useContentInfo() {
  const { content } = useDb();
  return useContentQuery(['info'], () => getContentInfo(content));
}

// ── user data ────────────────────────────────────────────────────────────────

/** The saved narrations, newest first. */
export function useBookmarks() {
  const { user, content, generation } = useDb();
  return useQuery({
    queryKey: ['user', 'bookmarks', generation],
    queryFn: async () => {
      const marks = await listBookmarks(user);
      return listHadithBySlugs(
        content,
        marks.map((m) => m.slug),
      );
    },
  });
}

export function useFolders() {
  const { user } = useDb();
  return useQuery({ queryKey: ['user', 'folders'], queryFn: () => listFolders(user) });
}

export function useNotes() {
  const { user } = useDb();
  return useQuery({ queryKey: ['user', 'notes'], queryFn: () => listNotes(user) });
}

/** The narrations the reader wrote a note on, with the note. */
export function useNotedHadith() {
  const { user, content, generation } = useDb();
  return useQuery({
    queryKey: ['user', 'noted', generation],
    queryFn: async () => {
      const notes = await listNotes(user);
      const text = new Map(notes.map((n) => [n.slug, n.text]));
      const rows = await listHadithBySlugs(content, [...text.keys()]);
      return rows.map((r) => ({ ...r, note: text.get(r.slug) }));
    },
  });
}

export function useHistory() {
  const { user, content, generation } = useDb();
  return useQuery({
    queryKey: ['user', 'history', generation],
    queryFn: async () => {
      const rows = await listHistory(user);
      return listHadithBySlugs(
        content,
        rows.map((m) => m.slug),
      );
    },
  });
}

/**
 * The narration opened last that this snapshot still has, for «continue reading» on the home
 * screen (one removed or renamed by a content update is skipped).
 */
export function useLastRead() {
  const { user, content, generation } = useDb();
  return useQuery({
    queryKey: ['user', 'last-read', generation],
    queryFn: async () => {
      const recent = await listHistory(user, 20);
      const [item] = await listHadithBySlugs(content, recent.map((r) => r.slug));
      return item ?? null;
    },
  });
}

export function useIsBookmarked(slug: string) {
  const { user } = useDb();
  return useQuery({ queryKey: ['user', 'bookmarked', slug], queryFn: () => isBookmarked(user, slug) });
}

export function useRecentSearches() {
  const { user } = useDb();
  return useQuery({ queryKey: ['user', 'recent-searches'], queryFn: () => listRecentSearches(user) });
}

/** Refetch user-data queries after a write. */
/** Stable across renders, so effects that depend on it run once per change, not every render. */
export function useInvalidateUser() {
  const qc = useQueryClient();
  return useCallback(() => qc.invalidateQueries({ queryKey: ['user'] }), [qc]);
}
