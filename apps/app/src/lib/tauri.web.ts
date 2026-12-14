/** Window globals injected by the Tauri desktop shell (`apps/desktop`). */
interface TauriInternals {
  invoke(cmd: string, args?: Record<string, unknown>): Promise<unknown>;
}

function internals(): TauriInternals | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { __TAURI_INTERNALS__?: TauriInternals }).__TAURI_INTERNALS__;
}

/** True inside the desktop shell, false in a browser. */
export function isDesktopShell(): boolean {
  return internals() !== undefined;
}

/**
 * Calls a command of the desktop shell: a plugin's (`plugin:opener|open_url`) or the shell's own
 * (`check_update`, `install_update`, `print_page` in `src-tauri/src/lib.rs`). Rejects outside it.
 */
export function invokeShell<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const tauri = internals();
  if (!tauri) return Promise.reject(new Error('not in the desktop shell'));
  return tauri.invoke(cmd, args) as Promise<T>;
}
