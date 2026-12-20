



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeStep } from '../ThemeStep';
import { elementProps, elements, findElement, invoke, resetState } from '../../../../../test/elementHarness';
const hooks = vi.hoisted(() => ({ mode: 'dark', opacity: 50, setMode: vi.fn(), setOpacity: vi.fn() }));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
vi.mock('../../hooks/useThemeSetting', () => ({ useThemeSetting: () => hooks }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('ThemeStep', () => {
  it.each(['dark', 'light', 'system'])('renders %s as selected and forwards explicit opacity values', (mode) => {
    hooks.mode = mode;
    const onNext = vi.fn();
    const onPrev = vi.fn();
    const tree = ThemeStep({ onNext, onPrev });
    const choices = elements(tree).filter((node) => String(elementProps(node).className).startsWith('guide-theme-mode-btn'));
    expect(choices.filter((node) => String(elementProps(node).className).includes('selected'))).toHaveLength(1);
    invoke(choices[2], 'onClick');
    expect(hooks.setMode).toHaveBeenCalledWith('system');
    const range = findElement(tree, (node) => elementProps(node).type === 'range');
    expect(elementProps(range)).toMatchObject({ min: 10, max: 100, value: 50 });
    invoke(range, 'onInput', { target: { value: '10' } });
    expect(hooks.setOpacity).toHaveBeenCalledWith(10);
    invoke(findElement(tree, (node) => elementProps(node).className === 'guide-next-btn'), 'onClick');
    expect(onNext).toHaveBeenCalledOnce();
  });
});
