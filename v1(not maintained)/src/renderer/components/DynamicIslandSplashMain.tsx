



import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/splash.css';
import i18n from '../i18n';
import { SplashScreen } from './SplashScreen';

const root = document.getElementById('root');
if (!root) {
  throw new Error(`[SplashRenderer] ${i18n.t('common.errors.rootMountNotFound', { defaultValue: '#root mount node not found' })}`);
}

createRoot(root).render(
  <StrictMode>
    <SplashScreen />
  </StrictMode>
);
