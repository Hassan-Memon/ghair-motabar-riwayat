/** A newer desktop version waiting to be installed (`update.web.ts`). */
export interface DesktopUpdate {
  /** The newer version, or null when there is none (always null on phones). */
  version: string | null;
  state: 'idle' | 'installing' | 'failed';
  install(): void;
  dismiss(): void;
}

const NONE: DesktopUpdate = { version: null, state: 'idle', install: () => {}, dismiss: () => {} };

/** Phones update through the stores and EAS Update, never through this. */
export function useDesktopUpdate(): DesktopUpdate {
  return NONE;
}
