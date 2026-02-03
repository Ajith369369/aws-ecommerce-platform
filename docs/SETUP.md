# Setup Guide

This guide will help you set up the e-commerce platform for local development.

## Prerequisites

- Node.js >= 22.0.0
- npm >= 10.0.0
- MongoDB (local installation or MongoDB Atlas account)
- Redis (local installation or Redis Cloud account)
- AWS Account (for S3, CloudWatch - optional for local development)

## Step 1: Install Dependencies

```bash
npm install
```

This installs dependencies for all workspaces (root, backend, admin-dashboard, user-dashboard, shared packages).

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

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

### User Dashboard (`apps/user-dashboard/.env.local`)

```bash
cd apps/user-dashboard
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3002
```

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

## Step 5: Verify Setup

1. **Backend Health Check:**
   ```bash
   curl http://localhost:3000/api/v1/health
   ```
   Should return: `{"status":"ok","timestamp":"...","uptime":...}`

2. **Admin Dashboard:**
   Open http://localhost:3001 in your browser

3. **User Dashboard:**
   Open http://localhost:3002 in your browser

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
- Admin Dashboard: Change port in `apps/admin-dashboard/package.json` scripts
- User Dashboard: Change port in `apps/user-dashboard/package.json` scripts

### Build Errors

- Run `npm install` at root level to ensure all dependencies are installed
- Check Node.js version: `node --version` should be >= 22.0.0
- Clear node_modules and reinstall: `npm run clean && npm install`

## Next Steps

- Read the main [README.md](./README.md) for architecture details
- Check [HELIO_INSTRUCTIONS.md](../Helio_AI/HELIO_INSTRUCTIONS.md) for deployment guide
- Review API endpoints in the README
- Explore the codebase structure

## Development Tips

- Use `npm run typecheck` to check TypeScript errors
- Use `npm run lint` to check code style
- Use `npm run format` to auto-format code
- Backend logs are structured JSON (use `pino-pretty` in development)
- Frontend uses React DevTools and Redux DevTools
