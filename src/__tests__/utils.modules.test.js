import { describe, it, expect, beforeEach } from 'vitest';
import {
  getTenantType,
  getModulesPrefs,
  setModulePref,
  resolveEnabledModules,
  MODULES_PREFS_KEY,
} from '../utils/modules';

describe('utils/modules', () => {
  beforeEach(() => localStorage.clear());

  it('getTenantType returns type_slug or null', () => {
    expect(getTenantType({ type_slug: 'clinic' })).toBe('clinic');
    expect(getTenantType({})).toBe(null);
    expect(getTenantType(null)).toBe(null);
  });

  it('getModulesPrefs returns {} when nothing stored', () => {
    expect(getModulesPrefs()).toEqual({});
  });

  it('setModulePref stores a boolean and getModulesPrefs reads it', () => {
    setModulePref('inventory', true);
    expect(getModulesPrefs()).toEqual({ inventory: true });
    expect(JSON.parse(localStorage.getItem(MODULES_PREFS_KEY))).toEqual({ inventory: true });
  });

  it('resolveEnabledModules returns [] when tenantType is null', () => {
    const catalog = { inventory: { typeSlugs: ['clinic'] } };
    expect(resolveEnabledModules(catalog, null, {})).toEqual([]);
  });

  it('resolveEnabledModules filters by typeSlugs', () => {
    const catalog = {
      inventory: { typeSlugs: ['boutique'], default: true },
      appointments: { typeSlugs: ['clinic'], default: true },
    };
    const out = resolveEnabledModules(catalog, 'clinic', {});
    expect(out.map((m) => m.id)).toEqual(['appointments']);
  });

  it('user prefs override default', () => {
    const catalog = { inventory: { typeSlugs: ['clinic'], default: true } };
    expect(resolveEnabledModules(catalog, 'clinic', {})).toHaveLength(1);
    expect(resolveEnabledModules(catalog, 'clinic', { inventory: false })).toHaveLength(0);
  });
  it('getModulesPrefs handles corrupted JSON', () => {
    localStorage.setItem(MODULES_PREFS_KEY, 'not-json');
    expect(getModulesPrefs()).toEqual({});
  });

  it('getModulesPrefs handles JSON null', () => {
    localStorage.setItem(MODULES_PREFS_KEY, 'null');
    expect(getModulesPrefs()).toEqual({});
  });

  it('resolveEnabledModules treats only explicit false as disabled', () => {
    const catalog = { inventory: { typeSlugs: ['clinic'], default: true } };

    // Only `false` disables. Everything else falls back to "enabled".
    expect(resolveEnabledModules(catalog, 'clinic', { inventory: false })).toHaveLength(0);

    // Non-boolean or corrupted values must NOT hide the module (fail-safe).
    expect(resolveEnabledModules(catalog, 'clinic', { inventory: 0 })).toHaveLength(1);
    expect(resolveEnabledModules(catalog, 'clinic', { inventory: null })).toHaveLength(1);
    expect(resolveEnabledModules(catalog, 'clinic', { inventory: 'x' })).toHaveLength(1);

    // Missing key → falls back to `default`.
    expect(resolveEnabledModules(catalog, 'clinic', {})).toHaveLength(1);

    // Explicit true → enabled.
    expect(resolveEnabledModules(catalog, 'clinic', { inventory: true })).toHaveLength(1);
  }); 
});