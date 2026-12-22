

import api from './api';
import { desktop, readyForDesktop } from './runtime';

Object.defineProperty(window, 'api', { value: api, configurable: false, writable: false });
Object.defineProperty(window, 'desktop', { value: desktop, configurable: false, writable: false });

async function mountDesktop(): Promise<void> {
  document.addEventListener('mousedown', (event) => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    let element: Element | null = event.target;
    while (element) {
      const region = getComputedStyle(element).getPropertyValue('-webkit-app-region').trim();
      if (region === 'no-drag' || element.matches('button,input,textarea,select,a')) return;
      if (region === 'drag' || element.hasAttribute('data-tauri-drag-region')) {
        desktop.send('window:start-dragging'); return;
      }
      element = element.parentElement;
    }
  });
  await readyForDesktop();
  desktop.send('window:renderer-ready');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // eslint-disable-next-line promise/prefer-await-to-then
    mountDesktop().catch(console.error);
  }, { once: true });
} else {
  // eslint-disable-next-line promise/prefer-await-to-then
  mountDesktop().catch(console.error);
}
