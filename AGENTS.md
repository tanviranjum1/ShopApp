# Agent Instructions

## Project overview

E-Shop is an electronics storefront with a React 16 frontend, an Express API, and MongoDB accessed through Mongoose. The frontend uses Redux and React Router. The backend owns authentication, catalog, user, order, inventory, and upload operations. The implemented account roles are `admin` and customer (`user`).

## Repository layout

- `frontend/src/`: React screens, components, Redux actions, and reducers.
- `backend/routes/` and `backend/controllers/`: HTTP routes and API behavior.
- `backend/models/`: Mongoose schemas.
- `backend/middleware/`: authentication and error handling.
- `backend/seeder.js`: safe local sample-data seeder.
- `backend/utils/orderValidation.js`: order validation and normalization.
- `PROJECT_FIX_REPORT.md`: current manual setup, verification evidence, and known limitations.

## Development and verification

Use the repository's existing JavaScript and CommonJS/ES module patterns. Keep changes focused and avoid adding dependencies unless needed.

From the repository root:

```powershell
npm install
npm --prefix backend install
npm --prefix frontend install
npm run dev
```

The local app uses the frontend at `http://localhost:3000` and backend at `http://localhost:5000`. For the isolated Docker database prepared for local testing:

```powershell
docker start el-shop-app-local-mongo
npm run data:import
```

Relevant verification commands:

```powershell
npm --prefix backend test
npm --prefix backend run build
npm --prefix frontend run build
npm run smoke:local
```

The smoke command requires the local database and app services to be running. Stop development services with `Ctrl+C`; stop MongoDB with `docker stop el-shop-app-local-mongo` when finished. The named volume holds local sample data between runs.

## Data and credentials safety

- Never point local seed, smoke, or destructive operations at production or an existing user database.
- The seeder must remain restricted to `el_shop_app_local`, idempotent, and limited to its own tagged fixtures. Do not restore a collection-wide deletion mode.
- Preserve existing `.env` files. Use ignored `.env.local` for local overrides.
- Never commit `.env`, `.env.local`, `.local-test-credentials.json`, local databases, uploads, logs, tokens, or generated passwords.
- Keep development-only passwords in the ignored credentials file; do not hardcode them in source or documentation.
- Do not push directly to `main`/`master`, force-push, merge, or deploy unless explicitly requested.

## API and workflow expectations

- Enforce permissions on the backend, even when the UI hides restricted actions.
- Derive order prices and totals from current catalog data, validate requested quantities against stock, and preserve ownership checks for customer order access.
- Keep passwords excluded from API responses.
- Validate upload type and size and retain admin-only upload access.
- Update `PROJECT_FIX_REPORT.md` when verification evidence or known limitations change. Distinguish tested behavior from untested behavior.
