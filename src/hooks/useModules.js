import { useEffect, useMemo, useState } from 'react';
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

  const toggleModule = (moduleId) => {
    const next = prefs[moduleId] === false;
    setModulePref(moduleId, next);
    setPrefs(getModulesPrefs());
  };

  return {
    modules,
    loading: configsLoading || storeLoading,
    tenantType,
    activeStore,
    toggleModule,
  };
}