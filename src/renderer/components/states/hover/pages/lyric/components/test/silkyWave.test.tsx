



import { describe, expect, it, vi } from 'vitest';
import { SilkyWave } from '../SilkyWave';
import type { TreeElement } from '../../../../../test/tree';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));

const model = vi.hoisted(() => ({ canvasRef: { current: null }, useSilkyWave: vi.fn() }));
vi.mock('../../hooks/useSilkyWave', () => ({ useSilkyWave: model.useSilkyWave }));
describe('SilkyWave', () => {
  it.each([true, false])('passes color and playing=%s to canvas animation hook', (playing) => { model.useSilkyWave.mockReturnValue(model.canvasRef); const color: [number, number, number] = [12, 34, 56]; const root = ((SilkyWave({ color, playing }) as TreeElement)); expect(root.type).toBe('canvas'); expect(root.props.ref).toBe(model.canvasRef); expect(root.props.className).toBe('lrc-wave-canvas'); expect(model.useSilkyWave).toHaveBeenCalledWith(color, playing); });
});
