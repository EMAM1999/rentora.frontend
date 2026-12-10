# Start the frontend
- `cd rentora.frontend`
- `npm install`
- `npm run dev`

## Modular UI (tenant-based screens)

The UI adapts to the type of business the active store belongs to. Each module (Inventory, Invoices, Appointments, Students, …) is declared in `public/configs.json` under the `modules` key and lists the `typeSlugs` it applies to. A module is shown only if:

1. The active store's `type_slug` is in the module's `typeSlugs`, and
2. The user has not explicitly disabled it (via `localStorage.modules_prefs`).

**Active store** = the store selected in `localStorage.active_store_id`, or the first store returned by `GET /auth/me/stores` if none selected.

Modules are **local-first**: their data lives in IndexedDB (Dexie, db name `rentora_local`), not on the server. Only the store's public profile (name, address, contact, hours) is sent to the backend.

Backend requirement: `GET /auth/me/stores` must return `type_slug` and `type_id` in addition to `type_name`.