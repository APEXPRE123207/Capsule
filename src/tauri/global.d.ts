


import type api from './api';
import type { desktop } from './runtime';

declare global {
  interface Window {
    api: typeof api;
    desktop: typeof desktop;
  }
}
