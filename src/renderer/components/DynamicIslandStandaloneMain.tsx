

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/index.css';
import '../styles/settings/settings.css';
import '../styles/standalone-window.css';
import { initTheme } from '../utils/theme';
import { bootstrapAuthSession, refreshAuthSession } from '../utils/authSession';
import useIslandStore from '../store/slices';
import i18n from '../i18n';
import { StandaloneWindow } from './StandaloneWindow';
import type { NowPlayingInfo } from '../store/types';

const root = document.getElementById('root');
if (!root) {
  throw new Error(`[StandaloneRenderer] ${i18n.t('common.errors.rootMountNotFound', { defaultValue: '#root mount node not found' })}`);
}
const rootEl = root;

async function bootstrap(): Promise<void> {
  await initTheme();
  const token = await bootstrapAuthSession();

  const handleNowPlayingUpdate = useIslandStore.getState().handleNowPlayingUpdate;
  const initialInfo = await window.api.mediaCurrentInfoGet().catch(() => null);
  handleNowPlayingUpdate(initialInfo as NowPlayingInfo | null);
  const unsubscribeNowPlaying = window.api.onNowPlayingInfo((info: NowPlayingInfo | null) => {
    handleNowPlayingUpdate(info);
  });

  window.addEventListener('beforeunload', () => {
    unsubscribeNowPlaying();
  });

  createRoot(rootEl).render(
    <StrictMode>
      <StandaloneWindow />
    </StrictMode>
  );

  // eslint-disable-next-line promise/prefer-await-to-then
  refreshAuthSession(token).catch(console.error);
}

void bootstrap();
