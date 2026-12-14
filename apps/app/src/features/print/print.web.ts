import { PRINT_CSS } from '@tehqeqat/core';

import { invokeShell, isDesktopShell } from '@/lib/tauri.web';

/** Browsers and the desktop shell (which prints through its own `print_page` command). */
export const canPrint = typeof window !== 'undefined' && typeof window.print === 'function';

/**
 * Prints an HTML fragment from `printableNarrationHtml` (escaped, built from parsed text):
 * it goes into a hidden element, and print CSS shows only that element on paper.
 */
export function printHtml(html: string): void {
  if (!canPrint) return;
  if (!document.getElementById('print-style')) {
    const style = document.createElement('style');
    style.id = 'print-style';
    style.textContent = PRINT_CSS;
    document.head.appendChild(style);
  }
  document.getElementById('print-root')?.remove();
  const root = document.createElement('div');
  root.id = 'print-root';
  root.innerHTML = html;
  document.body.appendChild(root);
  const done = () => {
    root.remove();
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  // macOS WebViews ignore window.print, so the desktop shell opens the dialog itself. If
  // `afterprint` never fires there, the hidden copy stays until the next print replaces it.
  if (isDesktopShell()) {
    invokeShell('print_page').catch(() => window.print());
    return;
  }
  window.print();
}
