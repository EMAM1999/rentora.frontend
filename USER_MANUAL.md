# Rentora — User Manual

Rentora connects people with local stores, clinics, and courses. If you own a business, Rentora also gives you a private dashboard to manage your operations — the data stays on your device, only your public listing is visible to the world.

---

## 1. Creating an account

1. Click **Register** in the top navigation.
2. Enter your full name, email, phone, and a password (at least 6 characters).
3. You are logged in automatically.

To log in later, use the same email and password.

---

## 2. Browsing the directory (everyone)

**Home / Stores.** Browse all approved stores. Use the search box and filters (type, category, rating, distance) to narrow the list.

**Map.** Open **Browse Map** to see stores on an interactive map near your location. Click a marker to see details and open the store page.

**Store page.** Shows the store's name, type, address, working hours (with an "open now" indicator when applicable), contact details, images, recent reviews, and any paid services the store subscribes to.

**Reviews.** Logged-in users can leave one review per store (rating 1–5 + comment). You can edit or delete your own review.

**Chat (if the store has it).** If a store has the **Online Chat** service, you can send it messages from its page. The store owner sees your messages in their dashboard.

---

## 3. Creating your own store

1. Log in.
2. Open **Create Store** from the profile menu (or the footer).
3. Fill in name, type, address, coordinates (or pick on the map), working hours, contact info.
4. Submit. The store is created with `is_approved = false` and appears in the directory **only after an admin approves it**.

You can edit your store from **Dashboard → Edit Store** at any time.

---

## 4. Your dashboard

After login, the **Dashboard** shows the stores you own.

Each store has three areas:

- **Profile & settings** — edit name, description, address, hours, contact, website, social links, images. These are the fields shown in the public directory.
- **Analytics** — visits, unique visitors, traffic sources, popular hours. (Requires the `visitor-analytics` service for detailed data.)
- **Services** — subscribe to platform services (see below).
- **Chat** — reply to customer messages (requires `online-chat`).

---

## 5. Platform services

Rentora offers optional paid services per store:

| Service | What it does |
|---|---|
| **Online Chat** | Enables the chat widget on your store page. |
| **Visitor Analytics** | Detailed visitor stats and demographics. |
| **Management Dashboard** | Advanced store-management view. |
| **User Data API** | Programmatic access to your store data. |
| **Advanced SEO Tools** | SEO helpers. |
| **Customer Insights** | Behavior and segmentation analytics. |

Subscribe from **Dashboard → Services**. A subscription is created with `payment_status = 'pending'` and becomes active once paid.

---

## 6. Store modules (Inventory, Appointments, …)

When you log in, Rentora detects the **type of your active store** and shows only the modules that fit it. A pharmacy sees **Inventory**; a clinic sees **Appointments**; a training center sees **Students**; and so on.

- **Switch store:** use the store selector in the top navigation (visible when you own more than one store).
- **Enable / disable a module:** open **Modules → Customize** and toggle any module on or off. Your choice is remembered on this device.
- **Where is the data?** All module data (products, appointments, students, invoices) is stored **only in this browser** using IndexedDB. It is **never uploaded** to the server.
- **Backup:** always export a backup before clearing browser data. (Backup/restore UI is on the roadmap; until it ships, do not clear your browser data if you rely on modules.)

> ⚠️ **Important:** module data is device-local. If you switch devices or clear your browser data, your modules will be empty. Keep a backup when the backup feature ships.

---

## 7. Privacy: what the server knows

The server stores **only**:

- Your account (name, email, phone, hashed password).
- Your store's **public profile** (name, type, address, hours, contact, images).
- Reviews, chat messages, visits, service subscriptions, and notifications related to your store.

The server **does not** store inventory, invoices, appointments, students, or any other operational data created in the modules.

---

## 8. Notifications & announcements

- **Announcements** on the home page are messages from Rentora admins (promotions, alerts, news).
- **Store notifications** appear in the dashboard when someone visits your store, messages you, reviews you, or when a service is about to expire.

---

## 9. Language

Use the language selector in the footer to switch between **English, العربية, Français, Español, Deutsch**. Your choice is remembered.

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| "Too many requests" | You hit the server's rate limit (10 req/s). Wait a second and retry. |
| Modules don't show up | Check that your active store's type is one that supports modules. Ask support if unsure. |
| Module data disappeared | Browser data was cleared, or you switched devices. Restore from your last backup when the feature is available. |
| Can't see chat | Your store needs the **Online Chat** service (or you are visiting a store that doesn't have it). |
| Store page not public | The store is pending admin approval. |