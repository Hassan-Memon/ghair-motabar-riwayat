import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Keyboard shortcuts for the desktop shell and the browser (phones have no keyboard):
 *   /  or  Ctrl+K   search (from any screen)
 *   Ctrl+B          bookmark the narration on screen
 *   Ctrl+P          print the narration on screen
 * Screens register what a key does while they are focused; the last focused one wins.
 */

type Handler = () => void;
const screenHandlers = new Map<string, Handler>();
const searchListeners = new Set<Handler>();
let goToSearch: Handler = () => undefined;

/** Opens the search tab with the cursor in its field. */
export function openSearch() {
  goToSearch();
  // The search screen may mount on this navigation; ask after it has.
  setTimeout(() => searchListeners.forEach((l) => l()), 50);
}

/** The search screen subscribes to focus its field when the reader asks for search. */
export function useSearchFocusRequest(focus: Handler) {
  useEffect(() => {
    searchListeners.add(focus);
    return () => {
      searchListeners.delete(focus);
    };
  }, [focus]);
}

/** Ctrl+<key> on this screen while it is focused. */
export function useScreenShortcut(key: 'b' | 'p', handler: Handler | undefined) {
  useFocusEffect(
    useCallback(() => {
      if (!handler) return undefined;
      screenHandlers.set(key, handler);
      return () => {
        if (screenHandlers.get(key) === handler) screenHandlers.delete(key);
      };
    }, [key, handler]),
  );
}

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));

/** Installed once at the root. `navigateToSearch` opens the search tab. */
export function useGlobalShortcuts(navigateToSearch: Handler) {
  useEffect(() => {
    goToSearch = navigateToSearch;
  }, [navigateToSearch]);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if ((mod && key === 'k') || (!mod && !e.altKey && e.key === '/' && !typing(e.target))) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (mod && !e.shiftKey && (key === 'b' || key === 'p')) {
        const handler = screenHandlers.get(key);
        if (!handler) return; // Ctrl+P elsewhere keeps the browser's own print
        e.preventDefault();
        handler();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
