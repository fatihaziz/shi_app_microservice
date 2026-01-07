# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build/Run Commands

### All Services (Development)
```bash
# Terminal 1: Identity Service (Port 3001)
cd backend-api/identity-service && npm install && npm run dev

# Terminal 2: Resource Service (Port 3002)
cd backend-api/resource-service && npm install && npm run dev

# Terminal 3: Operations Service (Port 3003)
cd backend-api/operations-service && npm install && npm run dev

# Terminal 4: Frontend (Port 3000)
cd frontend-app && npm install && npm run dev
```

### Database Setup
```sql
CREATE DATABASE shi_identity;
CREATE DATABASE shi_resource;
CREATE DATABASE shi_operations;
```

### Seed Default Data
```bash
# Identity Service - creates default users
cd backend-api/identity-service && npm run seed
# Creates: admin@shi-app.com / admin123 (admin)
#          manager@shi-app.com / manager123 (project_manager)

# Resource Service - creates sample customers and technicians
cd backend-api/resource-service && npm run seed
# Creates: 3 customers (PL0001-PL0003), 4 technicians (TK0001-TK0004)
```

### Frontend Commands
```bash
cd frontend-app
npm run dev      # Development server
npm run build    # Production build
npm run lint     # ESLint
```

## Architecture

```
shi_app_microservices/
├── backend-api/
│   ├── identity-service (3001)  # JWT auth, user management
│   ├── resource-service (3002)  # Customers, Technicians (master data)
│   └── operations-service (3003) # Projects, Schedules
├── frontend-app/ (3000)         # Next.js 14 + Tailwind
└── gateway/                     # Nginx config (production)
```

### Service Communication Pattern

**Authentication Flow:**
- Identity Service: Validates JWT locally using `verifyAccessToken()`
- Resource/Operations Services: Validate tokens via HTTP call to Identity Service `/api/auth/validate`

```
Frontend → Any Backend Service
              │
              ├─ If Identity Service: Local JWT verification
              │
              └─ If Resource/Operations: POST to Identity Service /api/auth/validate
                                         with Authorization header forwarded
```

### Database Per Service
Each service has its own MariaDB database (`shi_identity`, `shi_resource`, `shi_operations`). No direct cross-database queries - services communicate via HTTP.

### Key Business Logic

**Roles:** `admin`, `project_manager` (lowercase in code)

**Project Status Flow:** DRAFT → PENDING_SCHEDULE → IN_PROGRESS → COMPLETED

**Deletion Workflow (Customers/Projects):**
1. `project_manager` requests deletion → Status: `PENDING_APPROVAL`
2. `admin` approves → Soft delete (`deleted_at` timestamp)
3. `admin` rejects → Status returns to `NONE`

**Technicians:** `admin` can delete directly (no approval workflow)

**Data Snapshots:** Operations Service stores customer/technician data as JSON snapshots in projects to preserve historical data.

## Code Patterns

### Backend Service Structure (all services follow this)
```
service/
├── src/
│   ├── config/database.js      # Sequelize connection
│   ├── controllers/            # Request handlers
│   ├── middleware/auth.js      # authenticate(), authorize()
│   ├── models/                 # Sequelize models + index.js for associations
│   └── routes/                 # Express routers
├── www/server.js               # Entry point
├── app.js                      # Express app setup
└── .env.example                # Required env vars
```

### Frontend Structure
```
frontend-app/src/
├── api/                        # axios.ts (3 instances), *.service.ts
├── app/(dashboard)/            # Next.js App Router pages
├── components/                 # layout/, ui/
├── hooks/                      # useAuth, useProjects, useCustomers, useTechnicians
├── types/                      # TypeScript interfaces
└── lib/utils.ts                # cn(), formatDate()
```

### Auth Middleware Usage
```javascript
// Identity Service - local JWT verification
const { authenticate, authorize } = require('../middleware/auth');
router.get('/protected', authenticate, authorize('admin'), handler);

// Resource/Operations Services - remote validation via Identity Service
router.get('/protected', authenticate, authorize('admin', 'project_manager'), handler);
```

### Frontend API Pattern
```typescript
// Services use typed axios instances (identityApi, resourceApi, operationsApi)
import { projectService } from '@/api';
await projectService.create({ title, customer_id, location });

// SWR hooks for data fetching
import { useProjects, useCustomers } from '@/hooks';
const { projects, isLoading, mutate } = useProjects();
```

### Token Handling (Frontend)
- Stored in `sessionStorage` (accessToken, refreshToken)
- Auto-refresh on 401 via axios interceptor in `src/api/axios.ts`
- Redirect to `/login` if refresh fails

## Environment Variables

Each backend service requires `.env` (copy from `.env.example`):
- `PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `IDENTITY_SERVICE_URL` (resource/operations services only)
- `RESOURCE_SERVICE_URL` (operations service only)
- `JWT_SECRET`, `JWT_REFRESH_SECRET` (identity service only)
