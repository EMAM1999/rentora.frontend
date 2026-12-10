# Rentora — AI Context Prompt

> Paste this at the start of any new AI chat about this repo. It describes the project structure, conventions, and constraints so the assistant does not make wrong assumptions.

## Project

Rentora is a services-rental marketplace. **Frontend:** React 18 + Vite 6 + React Router 7 + Tailwind 4 + Leaflet. **Backend:** Node/Express + MySQL. **Local-first operational data** is stored in the browser via Dexie (`rentora_local` DB).

## Hard constraints

1. **Only the store's public profile goes to the server.** Operational data (inventory, invoices, appointments, students) lives in IndexedDB only.
2. **Never call `GET /stores/:id` from a module page** — it inserts a `store_visits` row server-side. Use `useActiveStore().activeStore`.
3. **Do not modify `AuthContext`, `useConfigs`, `useLanguage`, `apiClient`, `xapi.js`, `xfakeApi.js` unless explicitly asked.** They work.
4. **Preserve the request-factory pattern.** Every HTTP call goes through `createGetRequest` / `createQueryRequest` / `createPostRequest` / `createUpdateRequest` / `createDeleteRequest` / `createCachableGetRequest` from `src/api/requests.js`. Never call axios directly from a page or component.
5. **Do not invent fields.** `GET /auth/me/stores` returns `type_slug` and `type_id` (verified after our backend patch). If you need a new field, ask for the endpoint's actual `SELECT`.
6. **`data/schema.sql` is the real schema. `data/schema copy.sql` is legacy.** `data/*.json` are old mocks (used only by `xfakeApi.js`).
7. **Rate limit is 10 requests/sec per IP.** Cache via module-level variables (like `useConfigs`, `useActiveStore`) — do not fire parallel bursts on mount.
8. **Language is i18n.** Use `useLanguage(pageName)` and the JSON files under `public/assets/languages/`. Do not hard-code English strings in new pages without adding translation keys.

## File map (verified)
```
src/
├── api/
│ ├── apiClient.js axios singleton (token, IP, device headers; 401 → redirect /login)
│ ├── requests.js create*Request factories
│ ├── index.js re-exports
│ └── apiRequests.js legacy (searchStores) — unused
├── services/
│ ├── xapi.js second axios instance (used by AuthContext, StoreTypeSelect, MapView)
│ ├── xfakeApi.js mock (legacy)
│ ├── localDb.js Dexie db "rentora_local"
│ └── requests/
│ ├── Admin.js, Analytics.js, Announcements.js, Chats.js,
│ ├── Services.js, stores.js, User.js
│ └── Inventory.js local CRUD (same callback shape as remote)
├── contexts/AuthContext.jsx { user, setUser, loading, isAuthenticated, isAdmin,
│ register, login, logout, updateProfile, changePassword, token }
├── hooks/
│ ├── useConfigs.jsx GET /configs.json (module-level cache)
│ ├── useLanguage.jsx i18n loader
│ ├── useActiveStore.js cached store list + activeStore + tenantType
│ └── useModules.js enabled modules = catalog ∩ tenantType ∩ prefs
├── utils/
│ ├── Storage.js localStorage helpers
│ ├── helpers.js formatRating, getLocation, getTodayName, isInRangeTime
│ └── modules.js tenant resolver + module prefs
├── routes.jsx all routes
├── App.jsx BrowserRouter > AuthProvider > AppRoutes + Toaster
├── modules/<id>/ModulePage.jsx
├── pages/ HomePage, StoresPage, StoreDetailPage, CreateStorePage,
│ EditStorePage, DashboardPage, ProfilePage, ChatPage,
│ AnalyticsPage, ServicesPage, MapPage, admin/AdminDashboard,
│ auth/AuthPage, NotFoundPage
└── components/ Navbar, Footer, Layout, StoreCard(s), MapView, SearchStores,
CustomSelect, StoreTypeSelect, DynamicIcon, LoadingSpinner,
WeekTimeCards, Announcements, ProtectedRoute, AuthWrapper
```

---

## Backend routes (verified)
```
POST /rentora/auth/register, /login
GET /rentora/auth/me
PUT /rentora/auth/me, /me/password
GET /rentora/auth/me/stores → now also returns type_slug, type_id

POST /rentora/stores/get → filtered search (body)
GET /rentora/stores/types → { types, categories }
GET /rentora/stores/:id ⚠ inserts a store_visits row
POST /rentora/stores → create (pending approval)
PUT /rentora/stores/:id
DELETE /rentora/stores/:id (soft delete)
POST /rentora/stores/:storeId/images
GET /rentora/stores/:id/available-services
POST /rentora/stores/:id/services
GET /rentora/stores/:id/purchased-services
DELETE /rentora/stores/:storeId/services/:serviceId

GET /rentora/services, /services/:id, /services/store/:storeId
GET /rentora/chat/store/:storeId, POST ... (blocked if no online-chat service)
PUT /rentora/chat/store/:storeId/read
GET /rentora/analytics/store/:storeId, .../realtime
GET /rentora/reviews/store/:storeId, POST/PUT/DELETE
GET /rentora/notifications/store/:storeId, PUT/DELETE
GET /rentora/announcements (public, audience-filtered)
GET /rentora/admin/announcements, /stores/pending, /stores/all, /analytics/:storeId
PUT /rentora/admin/stores/:id/approve
DELETE /rentora/admin/stores/:storeId
POST /rentora/admin/store-types, DELETE /rentora/admin/store-types/:id
```

---


## Auth middleware (backend)

- `authenticate` — JWT → `req.userId`.
- `adminAuthenticate` — JWT + `users.role = 'admin'`.
- `ownerAuthenticate` — JWT + `stores.owner_user_id = req.userId`.
- `managerAuthenticate` — JWT + (admin OR owner OR `store_managers` row). **`store_managers` table is referenced but not in schema v2.0** — confirm before relying.

## Schema — key facts

- `stores.type_id` → `store_types.id` → `store_type_categories.id`.
- 8 categories, 44 types. `store_types.slug` is stable (`clinic`, `pharmacy`, `restaurant`, `gym`, …).
- `view_active_stores` includes `type_name`, `type_slug`, `type_icon`, `category_id`, `category_name`, `category_slug`.
- `store_services` links store ↔ platform `services` (`online-chat`, `visitor-analytics`, `management-dashboard`, `user-data-api`, `advanced-seo`, `customer-insights`).
- `users.role ∈ {'user', 'store_owner', 'admin'}`.
- `view_store_analytics` aggregates visits/messages/reviews/services.

## Modular UI system

- **Catalog:** `public/configs.json` → `modules` key: `{ id: { label, label_ar, typeSlugs[], route, icon, default } }`.
- **Tenant type:** `activeStore.type_slug` (from `useActiveStore`).
- **Enabled:** `useModules()` = catalog filtered by `type_slug ∈ typeSlugs` AND `localStorage.modules_prefs[id] !== false`.
- **Routes:** `routes.jsx` injects `enabledModules.map()` under `<ProtectedRoute>` → `lazy(() => import('./modules/<id>/ModulePage.jsx'))`.
- **Navbar:** `ModulesMenu` next to Services (only rendered if `isAuthenticated` and `modules.length > 0`).
- **Data:** Dexie (`src/services/localDb.js`). Request functions in `services/requests/<Module>.js` mirror the factory signature (`setData`, `setIsLoading`, `onSuccess`, `onFailure`) but operate on Dexie.

## When editing code

1. Respect the existing patterns — do not introduce Redux, Zustand, or a new state manager.
2. New requests → new file in `services/requests/`, using the existing factories (or the Dexie-shape for local modules).
3. New pages → `pages/` for public; `modules/<id>/` for module pages.
4. New routes → append in `routes.jsx` under the correct layout; module routes go inside `<ProtectedRoute>`.
5. New i18n strings → add to `public/assets/languages/<page>.json` for every language.
6. New modules → `public/configs.json` entry + `modules/<id>/ModulePage.jsx` + (optional) `services/requests/<Module>.js`.
7. Tests accompany every change (frontend: Vitest; backend: Vitest + supertest).
8. After every change, update `README.md`, `USER_MANUAL.md`, `AI_PROMPT.md` sections that are affected.

## Do not

- Do not call `GET /stores/:id` from module pages (visit tracking side-effect).
- Do not cache dynamic per-store endpoints without a key derived from the store ID.
- Do not hard-delete users or stores — the backend soft-deletes (sets `is_active = 0`).
- Do not send module data to the backend. Local-first is a hard requirement.
- Do not touch `data/schema copy.sql` or `data/*.json` — they are legacy.

## Known TODOs / caveats

- `routes/stores.js` has a `FIXME` about delete-store approval flow.
- `middleware/auth.js` references a `store_managers` table not present in schema v2.0.
- `changeLanguage` in `useLanguage` is fragile (only updates `lang` if a key exists in the current page's data).
- `routes/stores.js` `GET /:id` inserts a visit row on every call.
- Two axios instances coexist (`xapi.js` for auth, `apiClient.js` for everything else) — do not unify without a coordinated change.