import { useSyncExternalStore } from 'react';

/** Search filters, shared between the search tab and the filter sheet. */
export interface SearchFilters {
  book?: string;
  chapter?: string;
  /** A ruling category, one of RULING_FILTERS. */
  ruling?: string;
}

let filters: SearchFilters = {};
let query = '';
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** What is typed in the search field; the home screen clears it when it opens a ruling. */
export function setSearchQuery(next: string) {
  query = next;
  listeners.forEach((l) => l());
}

export function useSearchQuery(): string {
  return useSyncExternalStore(subscribe, () => query, () => query);
}

export function setSearchFilters(next: SearchFilters) {
  filters = next;
  listeners.forEach((l) => l());
}

export function useSearchFilters(): SearchFilters {
  return useSyncExternalStore(
    subscribe,
    () => filters,
    () => filters,
  );
}
