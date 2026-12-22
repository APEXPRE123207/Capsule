



import { describe, expect, it, vi } from 'vitest';

import { byClass, invoke, text } from '../../../../../test/tree';

import { VolumeControl } from '../VolumeControl';
import type { TreeElement } from '../../../../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));

const model = vi.hoisted(() => ({ volume: 50, isAvailable: true, handleVolumeChange: vi.fn() }));
vi.mock('../../hooks/useVolume', () => ({ useVolume: () => model }));
describe('VolumeControl', () => {
  it.each([0, 50, 100])('renders boundary value %i and forwards slider event', (value) => { model.volume = value; model.isAvailable = true; const root = ((VolumeControl() as TreeElement)); const input = byClass(root, 'brightness-slider'); expect(input.props).toMatchObject({ value, min: '0', max: '100', step: '1', disabled: false }); expect(text(root)).toContain(`${value}%`); const event = { target: { value: '25' } }; invoke(input, 'onChange', event); expect(model.handleVolumeChange).toHaveBeenCalledWith(event); });
  it('disables unavailable system control', () => { model.isAvailable = false; const root = ((VolumeControl() as TreeElement)); expect(byClass(root, 'brightness-slider').props.disabled).toBe(true); expect(text(root)).toContain('hover.volume.unavailable'); });
});
