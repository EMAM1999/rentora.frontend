export const MODULES_PREFS_KEY = 'modules_prefs';
export const ACTIVE_STORE_KEY = 'active_store_id';

export const getTenantType = (store) => store?.type_slug ?? null;

export const getModulesPrefs = () => {
  try {
    return JSON.parse(localStorage.getItem(MODULES_PREFS_KEY) || '{}');
  } catch {
    return {};
  }
};

export const setModulePref = (moduleId, enabled) => {
  const prefs = getModulesPrefs();
  prefs[moduleId] = !!enabled;
  localStorage.setItem(MODULES_PREFS_KEY, JSON.stringify(prefs));
};

export const resolveEnabledModules = (catalog = {}, tenantType = null, prefs = {}) => {
  if (!tenantType) return [];
  return Object.entries(catalog)
    .filter(([_, mod]) => Array.isArray(mod?.typeSlugs) && mod.typeSlugs.includes(tenantType))
    .filter(([id, mod]) => {
      if (Object.prototype.hasOwnProperty.call(prefs, id)) return prefs[id];
      return mod.default !== false;
    })
    .map(([id, mod]) => ({ id, ...mod }));
};