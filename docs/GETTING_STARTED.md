# Getting Started with Atlas of Humanity

This guide will help you set up the Atlas of Humanity development environment on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (v9 or higher) - Comes with Node.js
- **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
- **Redis** (v6 or higher) - [Download](https://redis.io/download)
- **Git** - [Download](https://git-scm.com/)

### Optional Tools
- **Docker** - For containerized development
- **Postman** - For API testing
- **VS Code** - Recommended IDE with extensions:
  - ESLint
  - Prettier
  - Prisma
  - Tailwind CSS IntelliSense

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/atlas-of-humanity.git
cd atlas-of-humanity
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# This will also install dependencies for all packages in the monorepo
```

### 3. Set Up PostgreSQL Database

#### Install PostGIS Extension

```sql
-- Connect to PostgreSQL as superuser
psql -U postgres

-- Create database
CREATE DATABASE atlas_dev;

-- Connect to the database
\c atlas_dev

-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
```

#### Configure Database Connection

```bash
# Copy environment file
cp packages/backend/.env.example packages/backend/.env

# Edit the .env file with your database credentials
# DATABASE_URL="postgresql://postgres:password@localhost:5432/atlas_dev?schema=public"
```

### 4. Set Up Redis

```bash
# Start Redis server (macOS with Homebrew)
brew services start redis

# Or start manually
redis-server
```

Update the Redis URL in `packages/backend/.env`:
```
REDIS_URL="redis://localhost:6379"
```

### 5. Run Database Migrations

```bash
cd packages/backend
npm run db:migrate

# Optional: Seed the database with sample data
npm run db:seed
```

### 6. Configure Frontend

```bash
# Copy environment file
cp packages/frontend/.env.example packages/frontend/.env

# Edit with your API URL
# VITE_API_URL=http://localhost:5000/api/v1
```

### 7. Start Development Servers

```bash
# From the root directory, start both frontend and backend
npm run dev

# Or start them separately:
npm run dev:backend  # Backend runs on http://localhost:5000
npm run dev:frontend # Frontend runs on http://localhost:3000
```

## Verifying Installation

### Check Backend

Open your browser and navigate to:
- Health check: http://localhost:5000/health
- API info: http://localhost:5000/api/v1

You should see JSON responses indicating the server is running.

### Check Frontend

Navigate to:
- Homepage: http://localhost:3000

You should see the Atlas of Humanity landing page.

### Check Database

```bash
cd packages/backend
npm run db:studio
```

This opens Prisma Studio at http://localhost:5555 where you can view and edit database records.

## Common Issues

### PostgreSQL Connection Error

**Problem:** `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution:**
1. Ensure PostgreSQL is running: `pg_ctl status`
2. Start PostgreSQL: `brew services start postgresql` (macOS)
3. Check your DATABASE_URL in `.env`

### PostGIS Extension Not Found

**Problem:** `ERROR: extension "postgis" is not available`

**Solution:**
```bash
# macOS
brew install postgis

# Ubuntu/Debian
sudo apt-get install postgresql-14-postgis-3

# Then reconnect and create extension
psql -U postgres -d atlas_dev -c "CREATE EXTENSION postgis;"
```

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::3000`

**Solution:**
```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9

# Or change the port in vite.config.ts (frontend) or .env (backend)
```

### Redis Connection Error

**Problem:** `Error: connect ECONNREFUSED 127.0.0.1:6379`

**Solution:**
```bash
# Check if Redis is running
redis-cli ping
# Should return "PONG"

# If not, start Redis
redis-server
```

## Development Workflow

### Creating a New Feature

1. Create a feature branch:
```bash
git checkout -b feature/your-feature-name
```

2. Make your changes in the appropriate package:
   - **Backend**: `packages/backend/src/`
   - **Frontend**: `packages/frontend/src/`
   - **Shared**: `packages/shared/src/`

3. Test your changes:
```bash
npm test
```

4. Commit your changes:
```bash
git add .
git commit -m "Add: your feature description"
```

5. Push and create a pull request:
```bash
git push origin feature/your-feature-name
```

### Database Changes

When modifying the database schema:

1. Edit `packages/backend/prisma/schema.prisma`
2. Create a migration:
```bash
cd packages/backend
npm run db:migrate
```
3. The migration will be applied automatically

### Code Quality

Before committing, ensure code quality:

```bash
# Lint all code
npm run lint

# Format all code
npm run format

# Run tests
npm test
```

## Next Steps

- Read the [Architecture Documentation](./ARCHITECTURE.md)
- Review the [API Documentation](./API.md)
- Check out the [Contributing Guidelines](../CONTRIBUTING.md)
- Explore the [Product Requirements Document](./PRD.md)

## Getting Help

- Check the [FAQ](./FAQ.md)
- Open an issue on GitHub
- Join our Discord community (link TBD)

Happy coding! 🌍
