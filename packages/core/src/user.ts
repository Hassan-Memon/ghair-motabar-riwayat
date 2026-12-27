import type { DbAdapter } from './db';
import { USER_SCHEMA } from './schema';

/**
 * The user DB: bookmarks, reading history, recent searches, settings and the content-refresh
 * state. It lives in its own file and is never replaced, so installing a new content snapshot
 * can never lose a bookmark. Rows refer to narrations by slug, which is stable across snapshots.
 */

export async function initUserDb(db: DbAdapter): Promise<void> {
  await db.exec(USER_SCHEMA);
}

const nowIso = () => new Date().toISOString();

// ── bookmarks ────────────────────────────────────────────────────────────────

export async function isBookmarked(db: DbAdapter, slug: string): Promise<boolean> {
  return !!(await db.get('SELECT 1 AS x FROM bookmarks WHERE hadith_slug = ?', [slug]));
}

/** Adds or removes a bookmark; returns the new state. */
export async function toggleBookmark(db: DbAdapter, slug: string, at = nowIso()): Promise<boolean> {
  const { changes } = await db.run('DELETE FROM bookmarks WHERE hadith_slug = ?', [slug]);
  if (changes > 0) {
    await db.run('DELETE FROM folder_items WHERE hadith_slug = ?', [slug]);
    return false;
  }
  await db.run('INSERT INTO bookmarks (hadith_slug, added_at) VALUES (?, ?)', [slug, at]);
  return true;
}

export interface UserEntry {
  slug: string;
  at: string;
}

export async function listBookmarks(db: DbAdapter): Promise<UserEntry[]> {
  return db.all<UserEntry>('SELECT hadith_slug AS slug, added_at AS at FROM bookmarks ORDER BY added_at DESC');
}

// ── folders ──────────────────────────────────────────────────────────────────

export interface Folder {
  id: number;
  name: string;
  /** The saved narrations in it, by slug. */
  slugs: string[];
}

/** The reader's folders, oldest first. A folder only ever holds saved narrations. */
export async function listFolders(db: DbAdapter): Promise<Folder[]> {
  const [folders, items] = await Promise.all([
    db.all<{ id: number; name: string }>('SELECT id, name FROM folders ORDER BY id'),
    db.all<{ folder_id: number; hadith_slug: string }>('SELECT folder_id, hadith_slug FROM folder_items'),
  ]);
  return folders.map((f) => ({ ...f, slugs: items.filter((i) => i.folder_id === f.id).map((i) => i.hadith_slug) }));
}

/** Makes a folder and returns its id; a name already used gives that folder. Null for a blank name. */
export async function createFolder(db: DbAdapter, name: string, at = nowIso()): Promise<number | null> {
  const clean = name.trim().replace(/\s+/g, ' ');
  if (!clean) return null;
  await db.run('INSERT OR IGNORE INTO folders (name, created_at) VALUES (?, ?)', [clean, at]);
  return (await db.get<{ id: number }>('SELECT id FROM folders WHERE name = ?', [clean]))?.id ?? null;
}

/** Removes a folder; its narrations stay saved. */
export async function deleteFolder(db: DbAdapter, id: number): Promise<void> {
  await db.run('DELETE FROM folder_items WHERE folder_id = ?', [id]);
  await db.run('DELETE FROM folders WHERE id = ?', [id]);
}

/** Puts a narration in a folder (saving it if it is not saved) or takes it out. */
export async function setInFolder(db: DbAdapter, id: number, slug: string, on: boolean, at = nowIso()): Promise<void> {
  if (!on) {
    await db.run('DELETE FROM folder_items WHERE folder_id = ? AND hadith_slug = ?', [id, slug]);
    return;
  }
  await db.run('INSERT OR IGNORE INTO bookmarks (hadith_slug, added_at) VALUES (?, ?)', [slug, at]);
  await db.run('INSERT OR IGNORE INTO folder_items (folder_id, hadith_slug) VALUES (?, ?)', [id, slug]);
}

// ── notes ────────────────────────────────────────────────────────────────────

/** Every note by slug, newest first. */
export async function listNotes(db: DbAdapter): Promise<{ slug: string; text: string }[]> {
  return db.all('SELECT hadith_slug AS slug, text FROM notes ORDER BY updated_at DESC');
}

export async function getNote(db: DbAdapter, slug: string): Promise<string> {
  return (await db.get<{ text: string }>('SELECT text FROM notes WHERE hadith_slug = ?', [slug]))?.text ?? '';
}

/** Saves the reader's note on a narration; a blank one removes it. */
export async function setNote(db: DbAdapter, slug: string, text: string, at = nowIso()): Promise<void> {
  if (!text.trim()) {
    await db.run('DELETE FROM notes WHERE hadith_slug = ?', [slug]);
    return;
  }
  await db.run(
    `INSERT INTO notes (hadith_slug, text, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(hadith_slug) DO UPDATE SET text = excluded.text, updated_at = excluded.updated_at`,
    [slug, text, at],
  );
}

// ── history ──────────────────────────────────────────────────────────────────

export const HISTORY_LIMIT = 200;

export async function recordOpened(db: DbAdapter, slug: string, at = nowIso()): Promise<void> {
  await db.run(
    `INSERT INTO history (hadith_slug, opened_at) VALUES (?, ?)
     ON CONFLICT(hadith_slug) DO UPDATE SET opened_at = excluded.opened_at`,
    [slug, at],
  );
  await db.run(
    `DELETE FROM history WHERE hadith_slug NOT IN
       (SELECT hadith_slug FROM history ORDER BY opened_at DESC LIMIT ?)`,
    [HISTORY_LIMIT],
  );
}

export async function listHistory(db: DbAdapter, limit = HISTORY_LIMIT): Promise<UserEntry[]> {
  return db.all<UserEntry>(
    'SELECT hadith_slug AS slug, opened_at AS at FROM history ORDER BY opened_at DESC LIMIT ?',
    [limit],
  );
}

/**
 * How far the reader got in a narration: the scroll offset from the top, in layout pixels.
 * An offset rather than a fraction, so sections opened or closed below the place read do not
 * move it. Only for narrations in the history; others are ignored.
 */
export async function saveScroll(db: DbAdapter, slug: string, scroll: number): Promise<void> {
  const value = Number.isFinite(scroll) ? Math.max(0, scroll) : 0;
  await db.run('UPDATE history SET scroll = ? WHERE hadith_slug = ?', [value, slug]);
}

export async function getScroll(db: DbAdapter, slug: string): Promise<number> {
  const row = await db.get<{ scroll: number }>('SELECT scroll FROM history WHERE hadith_slug = ?', [slug]);
  return row?.scroll ?? 0;
}

export async function clearHistory(db: DbAdapter): Promise<void> {
  await db.run('DELETE FROM history');
}

// ── recent searches ──────────────────────────────────────────────────────────

export const RECENT_SEARCH_LIMIT = 10;

export async function addRecentSearch(db: DbAdapter, query: string, at = nowIso()): Promise<void> {
  const q = query.trim().replace(/\s+/g, ' ');
  if (!q) return;
  await db.run(
    `INSERT INTO recent_searches (query, searched_at) VALUES (?, ?)
     ON CONFLICT(query) DO UPDATE SET searched_at = excluded.searched_at`,
    [q, at],
  );
  await db.run(
    `DELETE FROM recent_searches WHERE query NOT IN
       (SELECT query FROM recent_searches ORDER BY searched_at DESC LIMIT ?)`,
    [RECENT_SEARCH_LIMIT],
  );
}

export async function listRecentSearches(db: DbAdapter): Promise<string[]> {
  const rows = await db.all<{ query: string }>('SELECT query FROM recent_searches ORDER BY searched_at DESC');
  return rows.map((r) => r.query);
}

export async function clearRecentSearches(db: DbAdapter): Promise<void> {
  await db.run('DELETE FROM recent_searches');
}

// ── settings ─────────────────────────────────────────────────────────────────

export type Language = 'ur' | 'ar' | 'en';
export type ThemePref = 'system' | 'light' | 'paper' | 'dark';
export type UrduFont = 'mehr' | 'jameel';

export interface Settings {
  language: Language | null; // null: follow the device
  theme: ThemePref;
  urduFont: UrduFont;
  /** Reading text scale, 0.8–1.6. */
  textScale: number;
  /** Download content updates over mobile data too. */
  allowCellular: boolean;
}

export const DEFAULT_SETTINGS: Readonly<Settings> = {
  language: null,
  theme: 'system',
  urduFont: 'jameel',
  textScale: 1,
  allowCellular: false,
};

export const TEXT_SCALE_MIN = 0.8;
export const TEXT_SCALE_MAX = 1.6;

/** Parse stored values, ignoring anything unknown or malformed. */
export function parseSettings(rows: readonly { key: string; value: string }[]): Settings {
  const s: Settings = { ...DEFAULT_SETTINGS };
  for (const { key, value } of rows) {
    switch (key) {
      case 'language':
        if (value === 'ur' || value === 'ar' || value === 'en') s.language = value;
        break;
      case 'theme':
        if (value === 'system' || value === 'light' || value === 'paper' || value === 'dark') s.theme = value;
        break;
      case 'urduFont':
        if (value === 'mehr' || value === 'jameel') s.urduFont = value;
        break;
      case 'textScale': {
        const n = Number(value);
        if (Number.isFinite(n)) s.textScale = Math.min(TEXT_SCALE_MAX, Math.max(TEXT_SCALE_MIN, n));
        break;
      }
      case 'allowCellular':
        s.allowCellular = value === '1';
        break;
    }
  }
  return s;
}

export async function getSettings(db: DbAdapter): Promise<Settings> {
  return parseSettings(await db.all<{ key: string; value: string }>('SELECT key, value FROM settings'));
}

export async function setSetting<K extends keyof Settings>(db: DbAdapter, key: K, value: Settings[K]): Promise<void> {
  if (value === null) {
    await db.run('DELETE FROM settings WHERE key = ?', [key]);
    return;
  }
  const stored = typeof value === 'boolean' ? (value ? '1' : '0') : String(value);
  await db.run(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, stored],
  );
}

// ── content refresh state ────────────────────────────────────────────────────

export async function getState(db: DbAdapter): Promise<Record<string, string>> {
  const rows = await db.all<{ key: string; value: string }>('SELECT key, value FROM content_state');
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function setState(db: DbAdapter, values: Record<string, string | null>): Promise<void> {
  for (const [key, value] of Object.entries(values)) {
    if (value === null) await db.run('DELETE FROM content_state WHERE key = ?', [key]);
    else {
      await db.run(
        'INSERT INTO content_state (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        [key, value],
      );
    }
  }
}
