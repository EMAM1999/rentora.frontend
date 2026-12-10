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
  if (!tenantType || typeof catalog !== 'object') return [];
  return Object.entries(catalog)
    .filter(([, mod]) => Array.isArray(mod?.typeSlugs) && mod.typeSlugs.includes(tenantType))
    .filter(([id, mod]) => {
      if (Object.prototype.hasOwnProperty.call(prefs, id)) {
        // Only strict true means enabled; strict false means disabled;
        // anything else (corruption) falls back to default.
        if (prefs[id] == true) return true;
        if (prefs[id] == false) return false;
      }
      return mod.default !== false;
    })
    .map(([id, mod]) => ({ id, ...mod }));
};