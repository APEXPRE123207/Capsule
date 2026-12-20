


import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const rootDir = typeof import.meta.dirname !== 'undefined' ? import.meta.dirname : dirname(fileURLToPath(import.meta.url));

/** 所有窗口直接加载原生桌面模块，不再注入兼容 preload。
 * @returns 统一页面模块入口插件。
 */
function nativeDesktopPages(): Plugin {
  return {
    name: 'capsule-native-desktop-pages',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace(/<head(?:\s[^>]*)?>/i, '$&<script type="module" src="/tauri-bootstrap.ts"></script>'),
    },
  };
}

export default defineConfig({
  root: 'src/renderer',
  base: './',
  publicDir: resolve(rootDir, 'src/renderer/public'),
  clearScreen: false,
  server: { port: 1420, strictPort: true, host: '127.0.0.1' },
  plugins: [react(), tailwindcss(), nativeDesktopPages()],
  build: {
    outDir: resolve(rootDir, 'out/renderer'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        ...Object.fromEntries([
          'DynamicIslandIndex.html', 'DynamicIslandStandalone.html', 'DynamicIslandSplash.html',
          'DynamicIslandGuide.html', 'DynamicIslandTrayMenu.html',
        ].map((page) => [page, resolve(rootDir, 'src/renderer/html', page)])),
        capture: resolve(rootDir, 'src/renderer/capture.html'),
      },
    },
  },
});
