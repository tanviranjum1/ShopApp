# E-Shop UI — Signal

A compact electronics storefront built on the existing React 16, React Router 5,
Redux and React Bootstrap application. No production dependency or API contract
has been replaced. A compact gaming banner leaves room for products and prices
on the first screen. Admin pages switch the mobile dock to store management.

## Design system

- Navy surfaces, electric blue controls, mint highlights and orange calls to action.
- Semantic light/dark variables in `frontend/src/styles/`, imported by `frontend/src/index.css`; 4px spacing foundation,
  1240px content limit, consistent controls, product cards and panel spacing.
- Locally hosted DM Sans and Space Grotesk variable fonts with system fallbacks.
- The storefront, checkout and management screens use inline SVG icons.
- Admin directories support local search, with labeled records on narrow screens.
- Checkout links to completed steps and uses the same receipt layout as order details.
- Two product columns on phones; four on desktop. Category and workspace navigation
  scroll inside their own regions rather than overflowing the page.
- Mobile bottom navigation respects safe-area insets. Forms use 16px inputs on phones.
- Keyboard focus rings, skip link, native labels, text-based statuses, reduced-motion
  support, useful loading/error/empty states and password visibility controls.

## Navigation and behavior

| Visitor | Available workspace |
| --- | --- |
| Guest | Storefront, search, product details, cart, device-local saved items, authentication |
| Customer | `/dashboard`, `/orders`, `/profile` and existing checkout/order routes |
| Administrator | Customer features plus `/admin/dashboard` and all existing admin routes |

The existing server-issued boolean `isAdmin` determines the UI role. There is no
role picker or invented staff/seller role. Frontend route guards are a usability
layer, not a security boundary; backend authorization must remain enabled.

Login preserves safe internal checkout destinations, including the original
`?redirect=shipping` convention. External URLs and authentication redirect loops
are rejected. Registration uses the existing endpoint. No unsupported password
reset, payment or promotional promises were added.

Dashboard amounts aggregate actual paid order responses, including order tax and
shipping. Monthly bars reflect paid dates (creation dates as fallback), not synthetic
trends. Empty or failed API responses have explicit states. Customer orders now
have a real `/orders` route rather than the previous broken navigation link.

Theme preferences are stored under `eshop-theme`, support light/dark/device settings,
and are applied before React renders. Storage errors are tolerated. Saved product
snapshots use `eshop-saved` and are local to the current browser, not an account-synced
wishlist. Saved cards link to the product page to confirm current price and stock.
Quick-add on live catalog cards increments the existing quantity up to listed stock
and reports request failures instead of showing a false success.

**Catalog limitation:** the existing API paginates products without global price,
rating or sorting parameters. The filter panel explicitly says that these controls
apply to the current page. Search and existing pagination remain server-backed.
This UI update does not silently change the backend's catalog semantics.

## Verification

```sh
cd frontend
npm ci
NODE_OPTIONS=--openssl-legacy-provider npm test -- --watchAll=false --runInBand
REACT_APP_USE_LOCAL=true npm run build
```

`.github/workflows/ui-verification.yml` runs the unit tests, production build, and
`scripts/ui-smoke.cjs` on relevant changes. Browser tools are installed separately
from the application dependencies. Artifacts contain desktop/mobile screenshots
and a JSON report. Browser checks cover authentication destinations, route guards,
role navigation, cart quantities, saved items, theme persistence, filters, search,
empty/error states, responsive overflow and automated WCAG A/AA checks.

Browser captures use the **actual production frontend build with intercepted API
fixtures**, not a separate HTML mockup. Product images come from repository assets;
customer names, reviews and orders in previews are synthetic. Tests do not read
production accounts, place real orders or call a payment provider. Passing these
checks is not a substitute for testing live credentials, database operations,
payment callbacks, real devices or assistive technology.

To run browser checks locally after installing Playwright and axe-core in a separate
tools directory, expose that directory's `node_modules` through `NODE_PATH`, install
Playwright Chromium, then run `node scripts/ui-smoke.cjs` from the repository root.
Screenshots and reports are written under `artifacts/ui/`.
