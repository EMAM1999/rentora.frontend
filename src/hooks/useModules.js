import { useCallback, useEffect, useMemo, useState } from 'react';
import { useConfigs } from './index';
import { useActiveStore } from './useActiveStore';
import { getModulesPrefs, resolveEnabledModules, setModulePref } from '../utils/modules';

export default function useModules() {
  const { configs, loading: configsLoading } = useConfigs();
  const { activeStore, tenantType, loading: storeLoading } = useActiveStore();
  const [prefs, setPrefs] = useState(getModulesPrefs);

  useEffect(() => {
    setPrefs(getModulesPrefs());
  }, [activeStore?.id]);

  const modules = useMemo(
    () => resolveEnabledModules(configs?.modules || {}, tenantType, prefs),
    [configs?.modules, tenantType, prefs]
  );

  const toggleModule = useCallback((moduleId) => {
    const current = prefs[moduleId];
    const next = current === false ? true : false;
    setModulePref(moduleId, next);
    setPrefs(getModulesPrefs());
  }, [prefs]);

  return {
    modules,
    loading: configsLoading || storeLoading,
    tenantType,
    activeStore,
    toggleModule,
  };
}