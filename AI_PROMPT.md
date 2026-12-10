## Modular UI system

- Catalog: `public/configs.json` → `modules` key. Each entry: `{ label, label_ar, typeSlugs[], route, icon, default }`.
- Active store hook: `useActiveStore()` — returns `{ stores, activeStore, tenantType, loading, setActiveStore }`. Tenant type = `activeStore.type_slug` (from `view_active_stores`).
- Modules hook: `useModules()` — merges catalog + tenantType + `localStorage.modules_prefs`. Returns `{ modules, loading, toggleModule }`.
- Routes for modules are injected dynamically inside `<ProtectedRoute>` in `routes.jsx`, using `enabledModules.map()`. Do not hard-code module routes elsewhere.
- Each module lives at `src/modules/<id>/ModulePage.jsx`.
- Module data is stored locally in Dexie (`src/services/localDb.js`, db `rentora_local`). Requests follow the same factory signature as `services/requests/*` but read/write Dexie directly.
- Never call `GET /stores/:id` from inside a module — it inserts a `store_visits` row server-side. Use `useActiveStore().activeStore` instead.
- Backend contract: `GET /auth/me/stores` must include `type_slug`.