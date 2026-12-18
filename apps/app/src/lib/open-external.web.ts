import { invokeShell, isDesktopShell } from './tauri.web';

/**
 * Open a website link or PDF. In the desktop shell it goes to the system browser through the
 * opener plugin (a WebView would otherwise open a bare window); in a browser, a new tab.
 */
export function openExternal(url: string): void {
  if (isDesktopShell()) {
    void invokeShell('plugin:opener|open_url', { url }).catch(() => undefined);
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
