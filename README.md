# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

  ---

  ## Staging Deployment (Combined Frontend + API)

  This project includes a backend (Express + TypeScript) and a React frontend. For a simple private staging environment we bundle both into one container protected by Basic Auth.

  ### Features Added for Staging
  - Basic Auth middleware (all routes except `/api/health` and `/healthz`).
  - Health endpoints: JSON (`/api/health`) and plain text (`/healthz`).
  - Optional static serving of built frontend (served from `dist/`).
  - Dockerfile (multi-stage: build frontend + backend, then run).
  - `.env.example` with `SERVER_PORT`, `BASIC_AUTH_USER/PASS`, `JWT_SECRET`.

  ### Local Staging Test
  ```powershell
  # From repo root
  npm install
  cd server
  cp .env.example .env  # then edit secrets
  npm run build
  node dist/index.js
  curl -i http://localhost:7000/api/health
  ```
  Open http://localhost:7000 (enter Basic Auth credentials).

  ### Basic Auth
  Set `BASIC_AUTH_USER` and `BASIC_AUTH_PASS`. If unset, auth is bypassed (useful locally). Rotate the password periodically.

  ### Minimal Smoke Checks
  ```powershell
  curl -u staging:password http://localhost:7000/api/health
  curl -u staging:password http://localhost:7000/api/jobs
  ```
  Or run the automated script (server must be running):
  ```powershell
  npm run smoke
  ```

  ### Deploying to Render (Example)
  1. Push repo to GitHub.
  2. Create new Web Service, point at repository root.
  3. If using the Dockerfile, Render auto-detects; otherwise set build command to:
     `npm install && npm --prefix server run build && npm run build`
  4. Set environment variables from `server/.env.example`.
  5. Deploy; visit the service URL and authenticate.

  ### Docker Image (Local)
  ```powershell
  docker build -t dispatch-staging .
  docker run -p 7000:7000 \ 
    -e BASIC_AUTH_USER=staging -e BASIC_AUTH_PASS=changeMe -e JWT_SECRET=longsecret dispatch-staging
  ```

  ### Next Hardening Steps (Future)
  - Replace Basic Auth with real identity provider (OIDC / Auth0).
  - Add Postgres + Prisma for persistence.
  - Add WebSocket layer for live job updates.
  - CI pipeline (lint, test, build, push image) before deployment.

  ## Combined Dev Workflow
  Run backend + frontend concurrently with hot reload:
  ```powershell
  npm run dev
  ```
  Backend logs appear in one terminal pane; front-end at http://localhost:5173 (proxying /api to server).

  ## Docker Compose (Staging Shortcut)

  One command build + run (uses `docker-compose.yml`):
  ```powershell
  npm run docker:up
  ```
  Stop and remove:
  ```powershell
  npm run docker:down
  ```
  Follow logs:
  ```powershell
  npm run docker:logs
  ```
  Run container smoke test (after up):
  ```powershell
  npm run docker:smoke
  ```
  Rebuild image only:
  ```powershell
  npm run docker:build
  ```

  ### Postgres Service (Compose)
  A Postgres 16 container runs alongside the app when using docker-compose. Default credentials (change for real staging):
  - Host (inside network): db
  - External host: localhost
  - Port: 5433 (mapped from 5432)
  - User: dispatch
  - Password: dispatch
  - DB: dispatch

  Connection string example: `postgres://dispatch:dispatch@localhost:5433/dispatch` (externally) or `postgres://dispatch:dispatch@db:5432/dispatch` (from app container). Stored under `DATABASE_URL`.

  ### CI Workflow
  A GitHub Actions workflow (`.github/workflows/ci.yml`) runs on pushes / PRs to main:
  - Lint (non-blocking currently)
  - Build frontend + server
  - Build Docker image
  - Launch container with Basic Auth
  - Smoke test health + jobs endpoints
  - Always prints container logs on completion

  To add image publishing later, we can append a job that logs into GHCR and tags/pushes the built image.

## Driver Mobile App + Full Stack Local Testing

You now have three pieces that can run together: dispatcher web UI (Vite), API server (Express/TS), and the driver mobile app (Expo Router).

### 1. Environment Variables
`server/.env` already includes defaults:
```
PORT=7000
FORCE_BASIC_AUTH=1
BASIC_AUTH_USER=admin
BASIC_AUTH_PASS=admin
JWT_SECRET=dev_jwt_secret_change_later
STATIC_OTP_CODE=123456
```
Web frontend hits the API through the Vite dev proxy (`/api`). Mobile app resolves the API base via `EXPO_PUBLIC_API_URL` or falls back to `http://localhost:7000/api`.

If you are testing on a real phone, set the machine LAN IP:
```
$env:EXPO_PUBLIC_API_URL="http://YOUR_LAN_IP:7000/api"
```
Or create `towing-driver-app/app.config.js` with:
```js
export default {
  expo: {
    name: 'towing-driver-app',
    slug: 'towing-driver-app',
  extra: { apiUrl: 'http://YOUR_LAN_IP:7000/api' }
  }
};
```

### 2. Install Dependencies
```powershell
npm install
cd server; npm install; cd ..
cd towing-driver-app; npm install; cd ..
```

### 3. Start Everything
Single command (web + api + mobile):
```powershell
npm run dev:all
```
If you only want web + api:
```powershell
npm run dev
```

Processes:
- API on http://localhost:7000 (Basic Auth admin/admin; console login via /api/auth/login with admin/admin)
- Web UI on http://localhost:5173 (proxy `/api`)
- Expo Dev Tools in browser (choose device / simulator)

### 4. Driver Login (OTP Flow)
1. Open driver app (Simulator or Expo Go).
2. Enter a phone number (any digits, e.g. `0412345678`).
3. Request code – server accepts and (in dev) fixed code `123456` works for ALL numbers due to `STATIC_OTP_CODE`.
4. Enter `123456` and submit. You receive a session token stored locally.

### 5. Dispatch → Driver Workflow
1. In web UI create / assign a job to the driver (or use existing seeded job and assign it).
2. Mobile Driver Console tab: Pull to refresh / tap Refresh – active job appears.
3. Advance status through the buttons (Assigned → Enroute → On Scene → Towing → Completed or Cancelled).
4. Watch status update in web Jobs page (may require refresh until real-time layer is added).

### 6. Other Tabs
Tabs (Jobs, Map, Maintenance, Commissions, Analytics, Messages, Create Job) are scaffolded. Some show seed data (if provided by API) while Messages UI is prepared for future backend endpoints.

### 7. Testing On A Physical Device
Ensure your phone and computer are on the same Wi-Fi. Determine your machine IP:
```powershell
ipconfig | Select-String IPv4
```
Export env (PowerShell session) BEFORE starting mobile:
```powershell
$env:EXPO_PUBLIC_API_URL="http://192.168.1.50:7000/api"
npm run dev:all
```
If already running, stop and restart so Expo picks up the env.

### 8. Common Issues
| Symptom | Fix |
|---------|-----|
| Mobile cannot reach API | Use LAN IP in `EXPO_PUBLIC_API_URL`; ensure firewall allows port 7000. |
| OTP always failing | Verify `STATIC_OTP_CODE=123456` present and server restarted. |
| CORS errors (if hitting API directly) | Use the Vite proxy (`/api`) for web or ensure server CORS is enabled. |
| Job not appearing on driver | Confirm job assigned to that driver; refresh driver app. |

### 9. Next Enhancements (Roadmap)
- Real-time updates (WebSocket/SSE) to remove manual refresh.
- Persist data in Postgres (replace in-memory store).
- Push notifications for new assignments & messages.
- Production-grade OTP (Twilio/MessageBird) replacing static code.
- Role-based permissions & hardened auth.
- Offline queue for driver actions.

### Quick Smoke Commands
```powershell
curl -u admin:admin http://localhost:7000/api/health
curl -u admin:admin http://localhost:7000/api/jobs

# Obtain auth token for web console (admin/admin)
curl -u admin:admin -X POST http://localhost:7000/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin","password":"admin"}'
```

---



