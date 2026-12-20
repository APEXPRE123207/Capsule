



import { describe, expect, expectTypeOf, it } from 'vitest';
import type { ExtensionStatus, ExtensionProgressData } from '../extensionTypes';
describe('extensionTypes contracts', () => {
  it('fixes ExtensionStatus fields and accepts its explicit legal fixture', () => {
    expectTypeOf<ExtensionStatus>().toEqualTypeOf<{
      id: string;
      name: string;
      description: string;
      availableVersion: string;
      installedVersion: string | null;
      isInstalled: boolean;
      requiredRestart: boolean;
    }>();
    const fixture: ExtensionStatus = { id: 'sample', name: 'sample', description: 'sample', availableVersion: 'sample', installedVersion: null, isInstalled: false, requiredRestart: false };
    expect(fixture).toBeDefined();
    // @ts-expect-error ExtensionStatus.id 禁止使用契约外字段值。
    const invalid: ExtensionStatus['id'] = 123;
    expect(invalid).toBeDefined();
  });
  it('fixes ExtensionProgressData fields and accepts its explicit legal fixture', () => {
    expectTypeOf<ExtensionProgressData>().toEqualTypeOf<{
      id: string;
      progress: number;
      transferred: number;
      total: number;
    }>();
    const fixture: ExtensionProgressData = { id: 'sample', progress: 0, transferred: 0, total: 0 };
    expect(fixture).toBeDefined();
    // @ts-expect-error ExtensionProgressData.id 禁止使用契约外字段值。
    const invalid: ExtensionProgressData['id'] = 123;
    expect(invalid).toBeDefined();
  });
});
