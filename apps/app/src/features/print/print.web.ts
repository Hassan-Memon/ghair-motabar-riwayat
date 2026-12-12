import { PRINT_CSS } from '@tehqeqat/core';

/** Window.print works in the desktop shell on Windows and Linux and in browsers. */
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
  window.print();
}
