export const MODULES_PREFS_KEY = 'modules_prefs';
export const ACTIVE_STORE_KEY = 'active_store_id';

export const getTenantType = (store) => store?.type_slug ?? null;

export const getModulesPrefs = () => {
  try {
    const raw = localStorage.getItem(MODULES_PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
};

export const setModulePref = (moduleId, enabled) => {
  const prefs = getModulesPrefs();
  prefs[moduleId] = !!enabled;
  try {
    localStorage.setItem(MODULES_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore quota errors — pref will just revert next read
  }
};

export const resolveEnabledModules = (catalog = {}, tenantType = null, prefs = {}) => {
  if (typeof catalog !== 'object') return [];
  return Object.entries(catalog)
    .filter(([, mod]) => {
      if (!Array.isArray(mod?.typeSlugs)) return false;
      if (mod.typeSlugs.includes('*')) return true;
      return tenantType ? mod.typeSlugs.includes(tenantType) : false;
    })
    .filter(([id, mod]) => {
      if (Object.prototype.hasOwnProperty.call(prefs, id)) return prefs[id] !== false;
      return mod.default !== false;
    })
    .map(([id, mod]) => ({ id, ...mod }));
};