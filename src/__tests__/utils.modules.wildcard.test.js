import { describe, it, expect, beforeEach } from 'vitest';
import { resolveEnabledModules } from '../utils/modules';

describe('resolveEnabledModules — wildcard', () => {
  beforeEach(() => localStorage.clear());

  const catalog = {
    inventory: { typeSlugs: ['boutique'], default: true },
    backup: { typeSlugs: ['*'], default: true },
  };

  it('"*" shows for any tenant type', () => {
    expect(resolveEnabledModules(catalog, 'clinic', {}).map((m) => m.id)).toEqual(['backup']);
    expect(resolveEnabledModules(catalog, 'boutique', {}).map((m) => m.id).sort()).toEqual(['backup', 'inventory']);
  });

  it('"*" shows even when tenantType is null', () => {
    expect(resolveEnabledModules(catalog, null, {}).map((m) => m.id)).toEqual(['backup']);
  });

  it('user pref can disable a wildcard module', () => {
    const out = resolveEnabledModules(catalog, 'boutique', { backup: false });
    expect(out.map((m) => m.id)).toEqual(['inventory']);
  });
});