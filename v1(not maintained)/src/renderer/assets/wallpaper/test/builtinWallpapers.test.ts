



import { describe, expect, it } from 'vitest';
import { BUILTIN_WALLPAPERS, resolveBuiltinWallpaper } from '../builtinWallpapers';

describe('BUILTIN_WALLPAPERS', () => {
  it('avoids tilde paths rejected by Vite on Windows', () => {
    BUILTIN_WALLPAPERS.forEach((wallpaper) => {
      expect(wallpaper.src).not.toContain('~');
    });
  });

  it('should be a non-empty array', () => {
    expect(Array.isArray(BUILTIN_WALLPAPERS)).toBe(true);
    expect(BUILTIN_WALLPAPERS.length).toBeGreaterThan(0);
  });

  it('each entry should have expected fields', () => {
    BUILTIN_WALLPAPERS.forEach((wallpaper) => {
      expect(wallpaper).toHaveProperty('id');
      expect(wallpaper).toHaveProperty('name');
      expect(wallpaper).toHaveProperty('src');
      expect(wallpaper).toHaveProperty('defaultOpacity');

      expect(typeof wallpaper.id).toBe('string');
      expect(wallpaper.id.length).toBeGreaterThan(0);
      expect(typeof wallpaper.name).toBe('string');
      expect(wallpaper.name.length).toBeGreaterThan(0);
      expect(typeof wallpaper.src).toBe('string');
      expect(wallpaper.src.length).toBeGreaterThan(0);
      expect(typeof wallpaper.defaultOpacity).toBe('number');
    });
  });
});

describe('resolveBuiltinWallpaper', () => {
  it('should find wallpaper by id', () => {
    BUILTIN_WALLPAPERS.forEach((expected) => {
      const result = resolveBuiltinWallpaper(expected.id);
      expect(result).toBeDefined();
      expect(result!.id).toBe(expected.id);
      expect(result!.name).toBe(expected.name);
      expect(result!.src).toBe(expected.src);
      expect(result!.defaultOpacity).toBe(expected.defaultOpacity);
    });
  });

  it('should return undefined for unknown id', () => {
    expect(resolveBuiltinWallpaper('nonexistent-id')).toBeUndefined();
  });

  it('should handle empty string', () => {
    expect(resolveBuiltinWallpaper('')).toBeUndefined();
  });
});
