# E-commerce Platform

A full-stack e-commerce platform built with Node.js, TypeScript, Express, Next.js, MongoDB, Redis, BullMQ, and AWS services.

## Architecture

This is a **monorepo** using npm workspaces with a **one BFF per frontend** architecture:

- **Backend** (`apps/backend`): Main API (Express.js). Called **server-to-server only** by BFFs; browsers do not call it directly.
- **Admin BFF** (`apps/admin-bff`): BFF for the admin dashboard. Browsers (admin UI) call this; it proxies to the main API. Port 3003.
- **User BFF** (`apps/user-bff`): BFF for the user dashboard. Browsers (user UI) call this; it proxies to the main API. Port 3004.
- **Admin Dashboard** (`apps/admin-dashboard`): Next.js admin interface (port 3001). Calls admin-bff only.
- **User Dashboard** (`apps/user-dashboard`): Next.js user-facing interface (port 3002). Calls user-bff only.
- **Shared Packages** (`packages/shared-types`): Shared TypeScript types

## Tech Stack

### Backend

- Node.js 22.x/24.x LTS
- TypeScript 5.7.2
- Express 4.21.1
- MongoDB 6.10.0 (Mongoose 8.8.0)
- Redis 4.7.0
- BullMQ 5.30.0
- AWS SDK v3 (S3, CloudWatch)

### Frontend

- Next.js 15.1.6
- React 19.0.0
- TypeScript 5.7.2
- Tailwind CSS 3.4.17
- Redux Toolkit 2.3.0 (RTK Query)
- Redux Persist 6.0.0

## Prerequisites

- Node.js >= 22.0.0
- npm >= 10.0.0
- MongoDB (local or MongoDB Atlas)
- Redis (local or Redis Cloud/ElastiCache)
- AWS Account (for S3, CloudWatch, etc.)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

This installs dependencies for all workspaces (root, backend, admin-dashboard, user-dashboard, shared packages).

### 2. Environment Variables

#### Backend (`apps/backend/.env`)

Copy `apps/backend/.env.example` to `apps/backend/.env` and configure:

```env
# Server
PORT=3000
NODE_ENV=development
API_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001

# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce

# Redis
REDIS_URL=redis://localhost:6379
# Or use separate config:
# REDIS_HOST=localhost
# REDIS_PORT=6379
# REDIS_PASSWORD=
# REDIS_TLS=false

# AWS S3
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your-bucket-name
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key

# JWT
JWT_PRIVATE_KEY=-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----
JWT_PUBLIC_KEY=-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-token-secret-min-32-chars-long
JWT_REFRESH_EXPIRES_IN=7d

# External APIs
EXTERNAL_API_BASE_URL=https://fakestoreapi.com
WEBHOOK_SECRET=your-webhook-secret

# Logging
LOG_LEVEL=info
```

**Generate RSA Key Pair for JWT:**

```bash
# Generate private key
openssl genrsa -out jwt-private.pem 2048

# Generate public key
openssl rsa -in jwt-private.pem -pubout -out jwt-public.pem
```

#### Admin Dashboard (`apps/admin-dashboard/.env.local`)

Frontend calls the **admin BFF** (not the backend directly):

```env
NEXT_PUBLIC_API_URL=http://localhost:3003
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

#### User Dashboard (`apps/user-dashboard/.env.local`)

Frontend calls the **user BFF** (not the backend directly):

```env
NEXT_PUBLIC_API_URL=http://localhost:3004
NEXT_PUBLIC_APP_URL=http://localhost:3002
```

#### Admin BFF (`apps/admin-bff/.env`)

Copy `apps/admin-bff/.env.example` to `.env`. Defaults: `PORT=3003`, `MAIN_API_URL=http://localhost:3000`, `ALLOWED_ORIGIN=http://localhost:3001`.

#### User BFF (`apps/user-bff/.env`)

Copy `apps/user-bff/.env.example` to `.env`. Defaults: `PORT=3004`, `MAIN_API_URL=http://localhost:3000`, `ALLOWED_ORIGIN=http://localhost:3002`.

### 3. Start Services

#### Option A: Docker Compose (Recommended)

```bash
docker-compose up
```

This starts:

- MongoDB on port 27017
- Redis on port 6379
- Backend on port 3000
- Admin Dashboard on port 3001
- User Dashboard on port 3002

#### Option B: Manual Setup

**Start MongoDB and Redis:**

```bash
# MongoDB (if installed locally)
mongod

# Redis (if installed locally)
redis-server
```

**Start Backend:**

```bash
npm run dev:backend
# or
cd apps/backend
npm run dev
```

**Start BFFs** (required for dashboards to work):

```bash
npm run dev:admin-bff   # port 3003
npm run dev:user-bff     # port 3004
```

**Start Admin Dashboard:**

```bash
npm run dev:admin
# or
cd apps/admin-dashboard
npm run dev
```

**Start User Dashboard:**

```bash
npm run dev:user
# or
cd apps/user-dashboard
npm run dev
```

### 4. Access Applications

- **Admin Dashboard**: http://localhost:3001 (calls admin-bff)
- **User Dashboard**: http://localhost:3002 (calls user-bff)
- **Backend API**: http://localhost:3000 (called by BFFs only)
- **Admin BFF**: http://localhost:3003
- **User BFF**: http://localhost:3004
- **Health**: Backend `http://localhost:3000/api/v1/health`, Admin BFF `http://localhost:3003/api/v1/health`, User BFF `http://localhost:3004/api/v1/health`

## Workspace Commands

### Root Level

```bash
# Install all dependencies
npm install

# Run all apps in development
npm run dev

# Run specific app
npm run dev:admin      # Admin dashboard only
npm run dev:user       # User dashboard only
npm run dev:backend    # Backend only
npm run dev:admin-bff  # Admin BFF only (port 3003)
npm run dev:user-bff   # User BFF only (port 3004)

# Build all apps
npm run build

# Build specific app
npm run build:admin
npm run build:user
npm run build:backend

# Run tests
npm run test

# Type check
npm run typecheck

# Lint
npm run lint

# Format code
npm run format
```

### Workspace-Specific

```bash
# Backend
cd apps/backend
npm run dev          # Development
npm run build        # Build
npm run start        # Production
npm run test         # Tests

# Admin Dashboard
cd apps/admin-dashboard
npm run dev          # Development
npm run build        # Build
npm run start        # Production

# User Dashboard
cd apps/user-dashboard
npm run dev          # Development
npm run build        # Build
npm run start        # Production
```

## Project Structure

```
aws-ecommerce-platform/
├── apps/
│   ├── backend/              # Main API (Express) - server-to-server only
│   │   ├── src/
│   │   │   ├── config/       # Configuration
│   │   │   ├── routes/      # API routes
│   │   │   ├── services/    # Business logic
│   │   │   ├── models/      # Mongoose models
│   │   │   ├── middleware/  # Express middleware
│   │   │   ├── jobs/        # BullMQ jobs
│   │   │   └── utils/       # Utilities
│   │   └── package.json
│   ├── admin-bff/            # BFF for admin dashboard (Express proxy, port 3003)
│   ├── user-bff/             # BFF for user dashboard (Express proxy, port 3004)
│   ├── admin-dashboard/      # Admin frontend (Next.js, port 3001)
│   │   ├── src/
│   │   │   ├── app/          # App Router pages
│   │   │   ├── components/  # React components
│   │   │   ├── store/       # Redux store
│   │   │   └── lib/         # Utilities
│   │   └── package.json
│   ├── user-dashboard/       # User frontend (Next.js, port 3002)
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── store/
│   │   │   └── lib/
│   │   └── package.json
├── packages/
│   └── shared-types/         # Shared TypeScript types
│       ├── src/
│       └── package.json
├── .github/
│   └── workflows/
│       └── ci-cd.yml         # CI/CD pipeline
├── docker-compose.yml        # Local development
├── package.json              # Root workspace config
└── README.md
```

## Features

### Backend

- ✅ RESTful API with Express.js
- ✅ JWT authentication (RS256 access tokens, HS256 refresh tokens)
- ✅ MongoDB with Mongoose
- ✅ Redis for caching and refresh tokens
- ✅ BullMQ for background jobs
- ✅ AWS S3 for file uploads
- ✅ Webhook endpoints with idempotency
- ✅ Health check endpoint
- ✅ Structured logging with Pino
- ✅ Request ID tracing
- ✅ Rate limiting
- ✅ Input validation with Zod
- ✅ Error handling middleware

### Admin Dashboard

- ✅ Login/Register pages
- ✅ Dashboard with job summary widget
- ✅ Products list page
- ✅ Jobs/Queue status page (BullMQ visibility)
- ✅ Settings page with system status
- ✅ Protected routes
- ✅ Redux Toolkit with RTK Query
- ✅ Tailwind CSS styling

### User Dashboard

- ✅ Login/Register pages
- ✅ Products browsing
- ✅ User profile page
- ✅ Protected routes
- ✅ Redux Toolkit with RTK Query
- ✅ Tailwind CSS styling

## API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user
- `GET /api/v1/auth/me` - Get current user

### Products

- `GET /api/v1/products` - List products (with filtering)
- `GET /api/v1/products/:id` - Get product by ID

### Jobs

- `GET /api/v1/jobs` - List jobs
- `GET /api/v1/jobs/:id` - Get job by ID
- `GET /api/v1/jobs/summary` - Get job summary
- `POST /api/v1/jobs/trigger` - Trigger job (admin only)
- `POST /api/v1/jobs/:id/retry` - Retry failed job (admin only)

### System

- `GET /api/v1/system/status` - Get system status (admin only)
- `GET /api/v1/cache/stats` - Get cache statistics (admin only)

### Webhooks

- `POST /api/v1/webhooks/orders` - Order webhook (with idempotency)

### Health

- `GET /api/v1/health` - Health check

## Testing

```bash
# Run all tests
npm run test

# Run backend tests
cd apps/backend
npm run test

# Run with coverage
cd apps/backend
npm run test:coverage
```

## Deployment

### AWS Deployment

See [HELIO_INSTRUCTIONS.md](./HELIO_INSTRUCTIONS.md) for architecture and deployment (including BFFs).

**Recommended Setup:**

- Backend: Single t3.micro/t2.micro EC2 instance
- Frontend: Vercel, S3+CloudFront, or Amplify
- Database: MongoDB Atlas or AWS DocumentDB
- Cache: AWS ElastiCache Redis or Redis Cloud
- Storage: AWS S3

### Environment Variables

Ensure all required environment variables are set in your deployment environment.

## Adding New Apps

To add a new app to the monorepo:

1. Create new directory in `apps/` (e.g., `apps/new-app/`)
2. Add `package.json` with workspace configuration
3. Update root `package.json` scripts if needed
4. The app will automatically be included in workspace commands

## Contributing

1. Follow the code style guidelines (ESLint, Prettier)
2. Write tests for new features
3. Update documentation as needed
4. Run `npm run lint` and `npm run typecheck` before committing

## License

MIT
