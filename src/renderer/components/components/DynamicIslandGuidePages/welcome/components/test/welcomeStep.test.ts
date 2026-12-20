



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WelcomeStep } from '../WelcomeStep';
import { elementProps, elements, findElement, invoke, resetState, textContent } from '../../../../../test/elementHarness';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('WelcomeStep', () => {
  it('renders an autoplay preview and routes previous and completion actions separately', () => {
    const onComplete = vi.fn();
    const onPrev = vi.fn();
    const tree = WelcomeStep({ onComplete, onPrev });
    expect(elementProps(findElement(tree, (node) => node.type === 'video'))).toMatchObject({ src: '../video/sign.webm', autoPlay: true, muted: true, playsInline: true });
    expect(textContent(tree)).toContain('guide.welcome.title');
    const buttons = elements(tree).filter((node) => node.type === 'button');
    invoke(buttons[0], 'onClick');
    expect(onPrev).toHaveBeenCalledOnce();
    expect(onComplete).not.toHaveBeenCalled();
    invoke(buttons[1], 'onClick');
    expect(onComplete).toHaveBeenCalledOnce();
  });
});
