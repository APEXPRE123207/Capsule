



import { describe, expect, it } from 'vitest';
import { ServiceIcon } from '../service-icon';

describe('ServiceIcon', () => {
  it('should contain expected keys', () => {
    expect(ServiceIcon).toHaveProperty('CLOUDFLARE');
    expect(ServiceIcon).toHaveProperty('ALIBABACLOUD');
    expect(ServiceIcon).toHaveProperty('TENCENTCLOUD');
  });

  it('all values should be strings starting with ../svg/services/ and ending with .svg', () => {
    Object.entries(ServiceIcon).forEach(([, value]) => {
      expect(typeof value).toBe('string');
      expect(value).toMatch(/^\.\.\/svg\/services\/.+\.svg$/);
    });
  });

  it('should contain exactly 3 keys', () => {
    expect(Object.keys(ServiceIcon)).toHaveLength(3);
  });
});
