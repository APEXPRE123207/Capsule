



import { afterEach, beforeEach, vi } from 'vitest';
import { lifecycleHooks, resetLifecycle, unmountHooks } from '../../components/test/contentLifecycleHarness';
import { hookMocks } from '../../test/elementHarness';
import { useIslandBackgroundVideoSync } from '../useIslandBackgroundVideoSync';
import { registerVideoLoopTests } from './backgroundVideoHarness';
vi.mock('react', async (load) => ({ ...(await load<typeof import('react')>()), ...hookMocks, ...lifecycleHooks }));
beforeEach(() => { resetLifecycle(); vi.clearAllMocks(); });
afterEach(() => { unmountHooks(); });
registerVideoLoopTests('useIslandBackgroundVideoSync', useIslandBackgroundVideoSync);
