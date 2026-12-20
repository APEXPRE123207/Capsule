



import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/reset/reset.css';
import i18n from '../i18n';
import { initTheme } from '../utils/theme';
import { TrayMenu } from './components/DynamicIslandTrayMenu';

const root = document.getElementById('root');
if (!root) {
  throw new Error(`[TrayMenuRenderer] ${i18n.t('common.errors.rootMountNotFound', { defaultValue: '#root mount node not found' })}`);
}
const rootEl = root;


async function bootstrap(): Promise<void> {
  await initTheme();
  createRoot(rootEl).render(
    <StrictMode>
      <TrayMenu />
    </StrictMode>
  );
}

void bootstrap();
