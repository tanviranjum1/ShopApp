# Project Fix and Manual Test Preparation Report

Date: 2026-11-26
Working branch: `fix/core-workflows` (published to `origin`; not merged or deployed)

## Local environment

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend health: [http://localhost:5000/](http://localhost:5000/)
- Product API: [http://localhost:5000/api/products](http://localhost:5000/api/products)
- MongoDB database: `el_shop_app_local` at `mongodb://127.0.0.1:27017/el_shop_app_local`
- MongoDB runs in Docker container `el-shop-app-local-mongo`, bound only to `127.0.0.1:27017`, using the new persistent volume `el-shop-app-local-mongo-data`.
- The app services and MongoDB container were stopped after verification; start them with the commands below. The container and volume are retained.
- Root `.env.local` selects the local DB and has a generated JWT secret. Existing `.env` was preserved and never used for seed or API verification.
- Local generated account passwords are stored in [`.local-test-credentials.json`](/G:/previous/solo_repo/el-shop-app/.local-test-credentials.json), which is ignored by Git. Do not commit or share that file.
- The app implements `admin` and customer (`user`) roles; there is no distinct staff role.

## Seeded data

`npm run data:import` ran successfully and was run repeatedly to verify idempotency. A post-seed DB check reported:

- 3 accounts: one admin and two customers
- 6 electronics products, each with two synthetic customer reviews
- 3 sample orders: one unpaid, one paid and awaiting delivery, and one paid and delivered
- 2 paid orders, 1 unpaid order, and 1 delivered order

The seeder only accepts the local `el_shop_app_local` database. It upserts records tagged with seed keys, refuses collisions with untagged accounts/products, and never clears collections. The old destructive `data:destroy` command was removed; `node backend/seeder -d` is rejected.

## Development credentials

All accounts have cryptographically generated temporary passwords. Use the credential file above for each password.

| Role | Email |
| --- | --- |
| Admin | `admin@el-shop.local` |
| Customer | `amina@el-shop.local` |
| Customer | `rafi@el-shop.local` |

The smoke run verified all three logins. Admin login was also verified through the browser UI.

## Start and restart commands

From the repository root:

```powershell
docker start el-shop-app-local-mongo
npm run dev
```

To stop the app, press `Ctrl+C` in the `npm run dev` terminal. The MongoDB container and named volume remain available for the next session. To rerun the safe seed, use `npm run data:import`; it refreshes only tagged sample fixtures and preserves unrelated records.

Useful checks:

```powershell
npm run smoke:local
npm --prefix backend test
npm --prefix frontend run build
```

## Feature checklist and verification

| Feature | Status | Evidence |
| --- | --- | --- |
| MongoDB local connection and seed | PASS | Container ping succeeded; backend connected; repeated seed kept fixture totals at 3 users, 6 products, 3 orders. |
| Frontend and backend services | PASS | `npm run dev` started both; HTTP health checks returned 200; React development server compiled successfully. |
| Seeded product catalog in browser UI | PASS | Headless Edge rendered the seeded Airpods and iPhone cards. |
| Admin browser login | PASS | Generated admin credentials authenticated, persisted `userInfo`, and redirected to the home route. |
| Admin and customer API login | PASS | All three generated accounts returned valid tokens with expected role flags. |
| Product categories, brands, filters | PASS | Smoke requests returned the seeded categories/brands and expected filtered catalog results. |
| User listing and role restrictions | PASS | Admin list returned users without password fields; customer access was rejected with 401. |
| Customer order history and privacy | PASS | Each customer saw their own seeded orders; cross-customer order lookup returned 403. |
| Checkout totals and inventory | PASS | API smoke sent false price/total values; backend used catalog values, created the order, and reserved one item. Smoke cleanup deleted only its tagged-by-address order and restored stock. |
| Admin image upload and static retrieval | PASS | Authenticated JPG upload and GET of the returned `/uploads/...` path succeeded; smoke cleanup removed the uploaded file. |
| Admin product create/edit and profile update | NOT TESTED | No browser interaction was run for these forms. |
| Registration and customer profile UI | NOT TESTED | Authenticated API login and order access were checked; these UI forms were not exercised. |
| Admin delivery action | NOT TESTED | Seeded paid-awaiting-delivery order is available for manual verification; smoke confirmed customers cannot invoke delivery. |
| PayPal settlement | FAIL | The server still trusts the browser callback and does not verify the transaction with PayPal. Local config uses `PAYPAL_CLIENT_ID=test`, so payment UI is disabled. Do not use for real payments. |
| Frontend automated unit tests | NOT TESTED | No frontend test/spec files exist. |

## Tests, builds, and smoke results

- `npm run data:import` — PASS; repeatable without adding duplicate fixture records or deleting unrelated collections.
- `npm run smoke:local` — PASS. Verifies local DB selection, frontend routes, catalog/filter APIs, three account logins, user/order authorization, server-calculated checkout values, stock reservation/restoration, and authenticated image upload/retrieval.
- Browser smoke — PASS for admin login and seeded product visibility using headless Edge.
- `npm --prefix backend test` — PASS, 3 regression tests.
- `npm --prefix backend run build` — PASS, syntax checks.
- `npm --prefix frontend run build` — PASS, optimized production compilation.
- Dependency installs reported remaining audit advisories in the older dependency tree (root 16, backend 14, frontend 183 at install time). React Scripts also reports stale Browserslist data; Mongoose emits deprecation warnings.
- No production DB access, seed, or write was performed.

## Known remaining issues

- PayPal transactions are not verified server-side; settlement is unsafe for real payments and was not tested.
- Product create/edit, registration/profile forms, and the admin delivery click still need manual browser review.
- Dependency audit advisories and old Mongoose/Browserslist warnings remain.
- Sample orders marked paid are explicitly synthetic fixtures; their payment reference is not a real provider transaction.

## Manual test suggestions

1. Open [the local storefront](http://localhost:3000) and verify product cards, images, search, and category/brand/price/rating filters.
2. Sign in with the admin account, using its password from `.local-test-credentials.json`; test product editing, JPG/PNG upload, user administration, and the admin orders list.
3. Sign in as `amina@el-shop.local`; test add-to-cart, quantity changes, shipping, checkout, and her order history. Try opening an order belonging to `rafi@el-shop.local` and confirm it is denied.
4. As admin, mark the paid, awaiting-delivery sample order as delivered. The delivered sample order and unpaid sample order are also available for list/detail checks.
5. Payment completion is unavailable in this local setup; do not treat the synthetic paid orders as real PayPal transactions.
