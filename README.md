# Start the frontend
- `cd rentora.frontend`
- `npm install`
- `npm run dev`

# Rentora

A services-rental marketplace with two halves:

- **Public directory** — a light, server-backed listing of stores/clinics/courses (name, category, location, contact, working hours). Anonymous users can browse, search, view on a map, read reviews, and chat with store owners (if the store has the `online-chat` service).
- **Local management** — a per-device dashboard where a store owner manages operational data (inventory, invoices, appointments, students) stored **in the browser (IndexedDB)**, not on the server. Only the public profile is published back to the directory.

The UI adapts to the **type of the active store**: a pharmacy sees Inventory, a clinic sees Appointments, a training center sees Students, and so on. Users can further enable/disable modules per device.

---

## Architecture

```
┌───────────────────────────────────────┐                 ┌───────────────────────────┐
│ Frontend (React + Vite)               │                 │ Backend (Node/Express)    │
│                                       │                 │                           │
│ Public pages ──────────────HTTP───────┼───────────────▶│ /rentora/*                │
│ (stores, reviews, chat,               │                 │ MySQL: users, stores,     │
│ announcements, analytics)             │                 │ store_types, services,    │
│                                       │                 │ store_services, reviews,  │
│ Owner pages                           │                 │ chat_messages, visits,    │
│  ├─ Store profile / settings          │                 │ notifications,            │
│  ├─ Analytics, chat, services         │                 │ announcements             │
│  └─ Modules (Inventory, …)            │                 │                           │
│                                       │                 │                           │
│ IndexedDB (Dexie, rentora_local)      │                 │ No operational data       │
│  └─ inventory_items, (future:         │                 │ from modules is stored    │
│ invoices, appointments, …)            │                 │ here.                     │
└───────────────────────────────────────┘                 └───────────────────────────┘
```

- **Server stores:** users, stores (public profile only), store types & categories, platform services (`services`), purchased services (`store_services`), reviews, chat messages, visits, notifications, announcements.
- **Browser stores:** everything operational (inventory, future: invoices/appointments/students). Never sent to the server unless exported manually as a JSON backup.
- **The only link between the two:** the store's public profile (`name`, `address`, `latitude`, `longitude`, `working_hours`, `contact_*`, `website`, `social_links`, images). That data is edited via the store profile page (existing) and read back from `GET /stores/:id` and `GET /stores/get`.

---

## Tech stack

**Frontend**
- React 18, React Router 7, Vite 6, Tailwind 4
- Axios singleton (`src/api/apiClient.js`) + request-factory layer (`src/api/requests.js`)
- `react-hook-form`, `formik`, `yup`, `zod` (mixed; some are legacy)
- `leaflet` + `react-leaflet` for maps
- `react-hot-toast` for notifications
- `browser-image-compression` for image uploads
- **New:** `dexie` for IndexedDB, `vite-plugin-pwa` (planned)

**Backend**
- Node.js + Express
- MySQL via `mysql2/promise` pool (`services/database.js`)
- JWT auth (`jsonwebtoken`), `bcryptjs` for passwords
- Rate limiting: `express-rate-limit` + `rate-limiter-flexible`
  - **10 requests/second per IP** (`combinedLimiter`), **200 req/s global**

---

## Local development

### Frontend

```bash
cd rentora.frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc && vite build
npm run preview
```
`vite.config.js` proxies `/rentora` to `http://localhost:3000`.

Env vars (`.env`):
```
VITE_API_URL=http://localhost:3000/rentora
```

---

# Backend

```
cd rentora.backend
npm install
# configure .env with DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT, JWT_SECRET, CLIENT_URL
npm run dev / npm start
Or use nodemon for auto-reloading:
npm install -D nodemon
npx nodemon index.js
```

Run data/schema.sql in MySQL to create rentora_db (schema version 2.0).

data/schema copy.sql is a legacy version — do not use. data/*.json are old mocks used by services/xfakeApi.js; they are not used at runtime.

---

# Frontend structure (verified)
```
src/
├── api/
│   ├── apiClient.js       # axios singleton, interceptors, rate-limit retry helper
│   ├── requests.js        # create*Request factories (GET/POST/PUT/DELETE/QUERY/Cachable)
│   ├── index.js           # re-exports factories
│   └── apiRequests.js     # legacy helpers (searchStores, Haversine) — not used by pages
├── services/
│   ├── xapi.js            # second axios instance (legacy; used by AuthContext & a few components)
│   ├── xfakeApi.js        # mock API (legacy)
│   ├── localDb.js         # NEW: Dexie (rentora_local)
│   └── requests/
│       ├── Admin.js, Analytics.js, Announcements.js, Chats.js,
│       ├── Services.js, stores.js, User.js
│       └── Inventory.js   # NEW: local-first CRUD on Dexie
├── contexts/
│   └── AuthContext.jsx    # token, user, login/register/logout/updateProfile/changePassword
├── hooks/
│   ├── index.js           # useConfigs, useLanguage
│   ├── useConfigs.jsx     # fetch /configs.json (cached module-level)
│   ├── useLanguage.jsx    # i18n: /assets/languages/<page>.json + manifest
│   ├── useActiveStore.js  # NEW: cached store list + selected store + tenantType
│   └── useModules.js      # NEW: enabled modules = catalog ∩ tenantType ∩ prefs
├── utils/
│   ├── Storage.js         # localStorage helpers
│   ├── helpers.js         # formatRating, getLocation, getTodayName, isInRangeTime, …
│   └── modules.js         # NEW: prefs + tenant resolver
├── routes.jsx             # all routes (public + protected + dynamic module routes)
├── App.jsx                # BrowserRouter > AuthProvider > AppRoutes + Toaster
├── modules/               # NEW: per-module pages
│   └── inventory/ModulePage.jsx
├── pages/                 # existing pages (Home, Stores, StoreDetail, Dashboard, Profile,
│                          #   Chat, Analytics, Services, Map, admin/*, auth/*, NotFound)
└── components/            # Navbar, Footer, Layout, StoreCard, MapView, SearchStores, etc.
```

## Route pattern (verified):

* `LayoutWithNavbar` — login/register/map (no footer)
* `LayoutWithNavbarAndFooter` — home, stores, services
* Under `<ProtectedRoute>`: `/admin`, `/dashboard`, `/profile`, `/create-store`, `/edit-store/:id`, `/chat/:storeId?`, `/analytics/:storeId?`, + dynamically injected module routes.

---

# Request layer
All HTTP calls go through src/api/requests.js factories. Signature:
```
createGetRequest({ endPoint, action, ifSuccess, ifFailure })({
  id, params, body, setData, setIsLoading, setError, onSuccess, onFailure, dataAction
});
```
Variants:
* `createGetRequest` — `GET`
* `createQueryRequest` — `POST` with a body (used for filtered searches like `GET /stores/get`)
* `createPostRequest`, `createUpdateRequest` (PUT), `createDeleteRequest`
* `createCachableGetRequest` — caches in `localStorage` with TTL; must call `removeStorage(key)` on mutations
* `createCachableQueryRequest` — same but for QUERY

Cache invalidation: request modules explicitly call `removeStorage('/admin/announcements')` etc. in `ifSuccess`. Do not rely on TTL alone for mutations.

Rate limit retry: `apiClient.retryOnRateLimit(requestFn, maxRetries)` retries 429s

---

# Auth
`AuthContext` exposes:
```
{ user, setUser, loading, isAuthenticated, isAdmin, register, login, logout, updateProfile, changePassword, token }
```
* `isAdmin = user?.role === "admin"`.
* On mount, if a token exists, `GET /auth/me` loads the user.
* `ProtectedRoute` renders `<Outlet>` if `isAuthenticated`, else redirects to `/login`.

Backend also has `ownerAuthenticate` and `managerAuthenticate` middlewares (ownership + admin + `store_managers` table — the latter referenced but not present in schema v2.0; check before relying on it).

---

# Modular UI
The UI adapts to the active store's type.

* **Catalog:** `public/configs.json` → `modules` key. Each entry: `{ label, label_ar, typeSlugs[], route, icon, default }`.
* **Active store:** `useActiveStore()` — reads `localStorage.active_store_id`, else first store from `GET /auth/me/stores`. Exposes `activeStore`, `tenantType = activeStore.type_slug`, `setActiveStore`.
* **Enabled modules:** `useModules()` — filters the catalog by `tenantType ∈ typeSlugs`, then applies user preferences from `localStorage.modules_prefs`. Exposes `modules`, `toggleModule`, `loading`.
* **Routes:** injected inside `<ProtectedRoute>` in `routes.jsx` via `enabledModules.map()`. Module page lives at `src/modules/<id>/ModulePage.jsx`.
* **Navbar:** adds a "Modules" dropdown next to "Services".

**Backend contract:** `GET /auth/me/stores` must return `type_slug` and `type_id` from `view_active_stores` for tenant detection to work. Without it, no modules appear.
**Data storage:** module data lives in IndexedDB (`rentora_local`). Never call `GET /stores/:id` from module pages — it inserts a `store_visits` row server-side. Use `activeStore` from `useActiveStore()` instead.

---

# Rate limits & gotchas
* 10 req/sec per IP on `/rentora/*`. Cache aggressively (`useConfigs`, `useActiveStore`) and avoid parallel bursts.
* `AuthContext` uses `services/xapi.js` (separate axios instance). Other requests use `apiClient`. Both add the `Authorization: Bearer <token>` header, so auth works — but keep the split in mind when debugging.
* `createCachableGetRequest` keys on the `endPoint` string, not the params. Two calls with the same endpoint but different params will collide. Prefix or extend the key manually if needed.
* `data/schema copy.sql` is legacy. Use `data/schema.sql`.
* `data/*.json` are mocks for `xfakeApi.js`. Not used in production flow.
* `GET /stores/:id` writes a visit row every call. Do not poll it.

---

# Testing

Planned (not yet wired):

* Frontend: Vitest + Testing Library + `fake-indexeddb` (`npm run test`)
* Backend: Vitest + supertest (test DB or mocked `database.query`)

Test layout:
```
src/__tests__/                   # frontend
  utils.modules.test.js
  useModules.test.jsx
  Inventory.requests.test.js
```

---

# Roadmap

* ☑ Modular UI (catalog + tenant detection + user prefs)
* ☑ Inventory module (local-first Dexie)
* □ Invoices / Appointments / Students modules
* □ PWA + offline shell (`vite-plugin-pwa`)
* □ Backup / restore (`services/backup.js`, JSON export/import)
* □ Full test suites (frontend + backend)
* □ Consolidate `xapi.js` and `xfakeApi.js` into `apiClient.js`

---

# License

See `LICENSE`.