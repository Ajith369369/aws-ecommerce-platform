# Setup Guide

This guide will help you set up the e-commerce platform for local development.

## Prerequisites

- Node.js >= 22.0.0
- npm >= 10.0.0
- MongoDB (local installation or MongoDB Atlas account)
- Redis (local installation or Redis Cloud account)
- AWS Account (for S3, CloudWatch - optional for local development)

## Understanding npm Workspaces

This project uses **npm workspaces** (a monorepo structure) to manage multiple applications and shared packages in a single repository. This provides several benefits:

### What are npm Workspaces?

npm workspaces allow you to manage multiple packages (apps and shared libraries) in a single repository. The root `package.json` defines workspaces:

```json
"workspaces": [
  "apps/*",
  "packages/*"
]
```

This configuration tells npm to treat all directories in `apps/` and `packages/` as separate workspaces.

### Benefits of Workspaces

- **Single dependency installation**: Install all dependencies with one command
- **Shared dependencies**: Common packages are hoisted to the root `node_modules`, reducing duplication
- **Type safety**: Shared TypeScript types can be imported across workspaces
- **Consistent versions**: All workspaces use the same versions of shared dependencies
- **Simplified scripts**: Run commands across all workspaces or target specific ones

### Project Structure

```
aws-ecommerce-platform/
├── apps/
│   ├── backend/              # Main API (Express.js) - server-to-server only; called by BFFs
│   ├── admin-bff/            # BFF for Admin Dashboard (Express proxy, port 3003)
│   ├── user-bff/             # BFF for User Dashboard (Express proxy, port 3004)
│   ├── admin-dashboard/      # Admin frontend (Next.js, port 3001) → calls admin-bff
│   └── user-dashboard/       # User frontend (Next.js, port 3002) → calls user-bff
├── packages/
│   └── shared-types/         # Shared TypeScript types
└── package.json              # Root workspace configuration
```

**Architecture (one BFF per frontend):** Browsers talk only to their BFF (same-origin CORS). Each BFF proxies requests to the main API server-to-server. The main API is not called directly by browsers.

### Root package.json Scripts

All commands below are run from the **project root** (`aws-ecommerce-platform/`). The root `package.json` defines scripts that run across workspaces or target specific apps.

| Script                         | Description                                                                                                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Development**                |                                                                                                                                                                                  |
| `npm run dev`                  | Starts admin-dashboard and backend in parallel (single terminal). Use for quick full-stack dev.                                                                                  |
| `npm run dev:admin`            | Starts only the admin dashboard (Next.js on port 3001).                                                                                                                          |
| `npm run dev:user`             | Starts only the user dashboard (Next.js on port 3002).                                                                                                                           |
| `npm run dev:backend`          | Starts only the main backend API (Express on port 3000).                                                                                                                         |
| `npm run dev:admin-bff`        | Starts only the admin BFF (Express proxy on port 3003). Admin dashboard calls this.                                                                                              |
| `npm run dev:user-bff`         | Starts only the user BFF (Express proxy on port 3004). User dashboard calls this.                                                                                                |
| **Build**                      |                                                                                                                                                                                  |
| `npm run build`                | Builds all workspaces that define a `build` script (backend, admin-dashboard, user-dashboard, shared-types). Uses `--if-present` so workspaces without a build step are skipped. |
| `npm run build:admin`          | Builds only the admin dashboard.                                                                                                                                                 |
| `npm run build:user`           | Builds only the user dashboard.                                                                                                                                                  |
| `npm run build:backend`        | Builds only the backend (TypeScript to `dist/`).                                                                                                                                 |
| `npm run build:admin-bff`      | Builds only the admin BFF.                                                                                                                                                       |
| `npm run build:user-bff`       | Builds only the user BFF.                                                                                                                                                        |
| **Start (production)**         |                                                                                                                                                                                  |
| `npm run start:admin`          | Starts the admin dashboard in production mode (must be built first; serves on port 3001).                                                                                        |
| `npm run start:user`           | Starts the user dashboard in production mode (must be built first; serves on port 3002).                                                                                         |
| `npm run start:backend`        | Starts the backend in production mode (must be built first; runs on port 3000).                                                                                                  |
| `npm run start:admin-bff`      | Starts the admin BFF in production mode (port 3003).                                                                                                                             |
| `npm run start:user-bff`       | Starts the user BFF in production mode (port 3004).                                                                                                                              |
| `npm run start:prod:admin`     | Builds then starts the admin dashboard (same as running `build` then `start` in that workspace).                                                                                 |
| `npm run start:prod:user`      | Builds then starts the user dashboard.                                                                                                                                           |
| `npm run start:prod:backend`   | Builds then starts the backend.                                                                                                                                                  |
| `npm run start:prod:admin-bff` | Builds then starts the admin BFF.                                                                                                                                                |
| `npm run start:prod:user-bff`  | Builds then starts the user BFF.                                                                                                                                                 |
| `npm run validate:build`       | Runs `validate:build` in all workspaces: builds each app and echoes success. Use in CI to verify all workspaces build.                                                           |
| **Quality & checks**           |                                                                                                                                                                                  |
| `npm run test`                 | Runs tests in all workspaces that define a `test` script.                                                                                                                        |
| `npm run lint`                 | Runs ESLint in all workspaces that define a `lint` script.                                                                                                                       |
| `npm run typecheck`            | Runs TypeScript type checking (`tsc --noEmit`) in all workspaces that define `typecheck`.                                                                                        |
| `npm run typecheck:watch`      | Runs TypeScript in **watch mode** in backend, admin-dashboard, and user-dashboard. Re-runs typecheck when files change. Output from all three appears in the same terminal.      |
| `npm run format`               | Formats code with Prettier across the repo (root-level tool).                                                                                                                    |
| `npm run format:check`         | Checks that code is formatted (CI-friendly; does not write files).                                                                                                               |
| **Maintenance**                |                                                                                                                                                                                  |
| `npm run clean`                | Removes `node_modules` from root and from all workspace directories. Use before a fresh `npm install` if dependencies are broken.                                                |

**Notes:**

- **Workspace flags**: `--workspace=<name>` runs the script in one workspace; `--workspaces --if-present` runs it in every workspace that has that script (others are skipped).
- **Watch scripts**: `typecheck:watch` starts long-running processes; you’ll see combined output from backend, admin-dashboard, and user-dashboard. To run watch for one app only, use e.g. `npm run typecheck:watch --workspace=apps/backend`.
- **Windows**: `npm run clean` uses `rm -rf`; on Windows use a shell that supports it (e.g. Git Bash, WSL) or delete `node_modules` folders manually.

#### Format and format:check (no `--workspaces`)

The `format` and `format:check` scripts do **not** use the `--workspaces` flag. They run **Prettier once from the root** with a glob pattern:

- **`format`**: `prettier --write "**/*.{js,jsx,ts,tsx,json,md}"` — formats all matching files in the entire repo (root, `apps/`, and `packages/`) in a single run.
- **`format:check`**: `prettier --check "**/*.{js,jsx,ts,tsx,json,md}"` — checks that those files are already formatted; does not write. Useful in CI to fail if code is not formatted.

Because Prettier is invoked at the root and the glob covers the whole tree, there is no need to run a separate format script per workspace. One command formats (or checks) everything.

#### The `clean` script

The root script is:

```json
"clean": "rm -rf node_modules apps/*/node_modules packages/*/node_modules"
```

- **What it does**: Deletes all `node_modules` folders — the one at the repo root, and every one inside `apps/*` and `packages/*` (e.g. `apps/backend/node_modules`, `apps/admin-dashboard/node_modules`, `packages/shared-types/node_modules`). This gives you a clean slate for reinstalling dependencies.
- **When to use it**: Run `npm run clean` when dependencies are broken, after changing Node/npm versions, or when you want a fresh install. Then run `npm install` at the root to reinstall everything.
- **Windows**: The command uses Unix `rm -rf`. In **cmd.exe** or **PowerShell** it will not work. Use one of:
  - **Git Bash** or **WSL**: run `npm run clean` from there, or
  - **Manual cleanup**: delete the root `node_modules` folder and each `node_modules` inside `apps/backend`, `apps/admin-dashboard`, `apps/user-dashboard`, and `packages/shared-types`, then run `npm install` at the root.

## Step 1: Install Dependencies

### ⚠️ Important: Run npm install at Root Level Only

**You only need to run `npm install` once at the root level.** Do NOT run it in individual workspace folders (`apps/backend`, `apps/admin-dashboard`, etc.).

### Installation Steps

1. **Navigate to the project root:**

   ```bash
   cd D:\AJITHVERSE\AJITH_K_S\React\aws-ecommerce-platform
   ```

2. **Install all dependencies:**

   ```bash
   npm install
   ```

   This single command will:
   - Install dependencies for all workspaces (backend, admin-dashboard, user-dashboard, shared-types)
   - Create a single `node_modules` folder at the root (with workspace dependencies hoisted)
   - Link workspace packages together automatically
   - Install root-level dev dependencies (Prettier, Husky, etc.)

3. **Verify installation:**

   ```bash
   # Check if node_modules exists at root
   ls node_modules

   # List all installed workspaces
   npm ls --workspaces
   ```

### Why Not Install in Individual Folders?

Running `npm install` in individual workspace folders (`apps/backend`, `apps/admin-dashboard`, etc.) is:

- ❌ **Unnecessary** - npm workspaces handles it automatically
- ❌ **Can cause issues** - May create duplicate dependencies or break workspace linking
- ❌ **Inefficient** - Wastes disk space and installation time

### If You Need to Reinstall

If you encounter dependency issues, clean and reinstall:

```bash
# Clean all node_modules (from root)
npm run clean

# Reinstall everything
npm install
```

The `npm run clean` command removes `node_modules` from root and all workspaces, ensuring a fresh start.

## Step 2: Generate JWT Keys

You need to generate RSA key pair for JWT access tokens:

```bash
# Generate private key (2048-bit RSA)
openssl genrsa -out jwt-private.pem 2048

# Generate public key from private key
openssl rsa -in jwt-private.pem -pubout -out jwt-public.pem
```

**Important:** Keep these keys secure and never commit them to version control.

## Step 3: Set Up Environment Variables

### Backend (`apps/backend/.env`)

Copy the example file and configure:

```bash
cd apps/backend
cp .env.example .env
```

Then edit `.env` and set the following:

```env
# Server
PORT=3000
NODE_ENV=development
API_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001

# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce

# Redis
REDIS_URL=redis://localhost:6379
# Or for Redis Cloud:
# REDIS_URL=rediss://default:password@host:port

# AWS S3 (optional for local dev, but required for file uploads)
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your-bucket-name
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key

# JWT - Copy the content of your generated keys here
JWT_PRIVATE_KEY=-----BEGIN RSA PRIVATE KEY-----
... (paste your private key here, keep newlines as \n)
-----END RSA PRIVATE KEY-----

JWT_PUBLIC_KEY=-----BEGIN PUBLIC KEY-----
... (paste your public key here, keep newlines as \n)
-----END PUBLIC KEY-----

JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-token-secret-min-32-chars-long-make-it-random
JWT_REFRESH_EXPIRES_IN=7d

# External APIs
EXTERNAL_API_BASE_URL=https://fakestoreapi.com
WEBHOOK_SECRET=your-webhook-secret-for-verification

# Logging
LOG_LEVEL=info
```

**Note:** For JWT keys in `.env`, you can either:

1. Use `\n` for newlines: `JWT_PRIVATE_KEY=-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----`
2. Or use a single line (remove actual newlines)

### Admin Dashboard (`apps/admin-dashboard/.env.local`)

```bash
cd apps/admin-dashboard
cp .env.example .env.local
```

Edit `.env.local` (browser calls admin-bff, not backend directly):

```env
NEXT_PUBLIC_API_URL=http://localhost:3003
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

### User Dashboard (`apps/user-dashboard/.env.local`)

```bash
cd apps/user-dashboard
cp .env.example .env.local
```

Edit `.env.local` (browser calls user-bff, not backend directly):

```env
NEXT_PUBLIC_API_URL=http://localhost:3004
NEXT_PUBLIC_APP_URL=http://localhost:3002
```

### Admin BFF (`apps/admin-bff/.env`)

```bash
cd apps/admin-bff
cp .env.example .env
```

Default values (port 3003, proxies to backend 3000, allows origin 3001) are usually sufficient for local dev.

### User BFF (`apps/user-bff/.env`)

```bash
cd apps/user-bff
cp .env.example .env
```

Default values (port 3004, proxies to backend 3000, allows origin 3002) are usually sufficient for local dev.

## Step 4: Start Services

### Option A: Using Docker Compose (Recommended)

This starts MongoDB, Redis, and all applications:

```bash
docker-compose up
```

### Option B: Manual Setup

**1. Start MongoDB:**

If installed locally:

```bash
mongod
```

Or use MongoDB Atlas (cloud) - update `MONGODB_URI` in `.env`.

**2. Start Redis:**

If installed locally:

```bash
redis-server
```

Or use Redis Cloud (free tier available) - update `REDIS_URL` in `.env`.

**3. Start Backend:**

```bash
npm run dev:backend
# or
cd apps/backend
npm run dev
```

**4. Start Admin Dashboard:**

```bash
npm run dev:admin
# or
cd apps/admin-dashboard
npm run dev
```

**5. Start User Dashboard:**

```bash
npm run dev:user
# or
cd apps/user-dashboard
npm run dev
```

**6. Start Admin BFF** (required for admin dashboard to work):

```bash
npm run dev:admin-bff
# or
cd apps/admin-bff
npm run dev
```

**7. Start User BFF** (required for user dashboard to work):

```bash
npm run dev:user-bff
# or
cd apps/user-bff
npm run dev
```

**Order:** Start backend first, then both BFFs, then the dashboards. Or use Docker Compose if it is updated to run BFFs.

## Step 5: Verify Setup

1. **Backend Health Check:**

   ```bash
   curl http://localhost:3000/api/v1/health
   ```

   Should return: `{"status":"ok","timestamp":"...","uptime":...}`

2. **Admin BFF Health Check:**

   ```bash
   curl http://localhost:3003/api/v1/health
   ```

   Should return: `{"status":"ok","service":"admin-bff"}`

3. **User BFF Health Check:**

   ```bash
   curl http://localhost:3004/api/v1/health
   ```

   Should return: `{"status":"ok","service":"user-bff"}`

4. **Admin Dashboard:** Open http://localhost:3001 in your browser (calls admin-bff on 3003).

5. **User Dashboard:** Open http://localhost:3002 in your browser (calls user-bff on 3004).

## Step 6: Create First User

1. Go to http://localhost:3001/register (Admin Dashboard) or http://localhost:3002/register (User Dashboard)
2. Register a new account
3. After registration, you'll be redirected to login
4. Login with your credentials

## Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running: `mongosh` should connect
- Check `MONGODB_URI` in `.env` is correct
- For MongoDB Atlas, ensure your IP is whitelisted

### Redis Connection Issues

- Ensure Redis is running: `redis-cli ping` should return `PONG`
- Check `REDIS_URL` or `REDIS_HOST`/`REDIS_PORT` in `.env`
- For Redis Cloud, verify the connection string format

### JWT Errors

- Ensure `JWT_PRIVATE_KEY` and `JWT_PUBLIC_KEY` are properly formatted
- Keys must be valid RSA key pair (2048-bit minimum)
- Check that newlines are preserved (use `\n` in .env)

### Port Already in Use

- Backend: Change `PORT` in `apps/backend/.env`
- Admin BFF: Change `PORT` in `apps/admin-bff/.env` (default 3003)
- User BFF: Change `PORT` in `apps/user-bff/.env` (default 3004)
- Admin Dashboard: Change port in `apps/admin-dashboard/package.json` scripts (default 3001)
- User Dashboard: Change port in `apps/user-dashboard/package.json` scripts (default 3002). If you change dashboard ports, update the corresponding BFF `ALLOWED_ORIGIN` and frontend `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_APP_URL`.

### Build Errors

- **Always run `npm install` at root level only** (see Step 1 for workspace explanation)
- Check Node.js version: `node --version` should be >= 22.0.0
- Clear node_modules and reinstall: `npm run clean && npm install`
- If you accidentally ran `npm install` in a workspace folder, delete that workspace's `node_modules` and run `npm install` at root again

### Workspace Installation Issues

- **Symptom**: "Cannot find module" errors or missing dependencies
- **Solution**:
  1. Ensure you're running `npm install` from the root directory
  2. Verify workspaces are configured: `npm ls --workspaces`
  3. If issues persist: `npm run clean && npm install`
- **Never run `npm install` in individual workspace folders** - this breaks the workspace linking

## Next Steps

- Read the main [README.md](../README.md) for architecture details
- Check [HELIO_INSTRUCTIONS.md](../HELIO_INSTRUCTIONS.md) for deployment and BFF architecture
- Review API endpoints in the README
- Explore the codebase structure

## Development Tips

- **Root scripts**: See [Root package.json Scripts](#root-packagejson-scripts) above for all commands you can run from the project root.
- Use `npm run typecheck` to check TypeScript errors; use `npm run typecheck:watch` for continuous type checking.
- Use `npm run lint` to check code style and `npm run format` to auto-format code.
- Backend logs are structured JSON (use `pino-pretty` in development).
- Frontend uses React DevTools and Redux DevTools.
