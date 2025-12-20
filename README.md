# shi_app - Streamlined Project Management System

Sistem manajemen proyek berbasis microservices dengan fokus pada Data Master, Eksekusi Proyek, dan Kontrol Akses.

## Arsitektur

```
shi_app/
├── backend-api/
│   ├── identity-service     (Port 3001) - JWT Authentication
│   ├── resource-service     (Port 3002) - Master Data (Customers, Technicians)
│   └── operations-service   (Port 3003) - Project Management
└── frontend-app/            (Port 3000) - Next.js + Tailwind
```

## Tech Stack

- **Backend**: Express.js (Microservices)
- **Auth**: JWT (Access + Refresh Tokens)
- **Database**: MariaDB (Per service)
- **Frontend**: Next.js + Tailwind CSS
- **Gateway**: Nginx (Production) / CORS (Development)

## Quick Start

### Prerequisites
- Node.js 18+
- MariaDB/MySQL 10+

### 1. Database Setup
```sql
CREATE DATABASE shi_identity;
CREATE DATABASE shi_resource;
CREATE DATABASE shi_operations;
```

### 2. Identity Service
```bash
cd backend-api/identity-service
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run seed     # Create default users
npm run dev      # Start on port 3001
```

**Default Users:**
- Admin: `admin` / `admin123`
- Manager: `manager` / `manager123`

### 3. Resource Service
```bash
cd backend-api/resource-service
npm install
cp .env.example .env
# Edit .env
npm run dev      # Start on port 3002
```

### 4. Operations Service
```bash
cd backend-api/operations-service
npm install
cp .env.example .env
# Edit .env
npm run dev      # Start on port 3003
```

## Core Features

### 1. Authentication (Identity Service)
- JWT-based authentication
- Role-based access control (ADMIN, MANAGER)
- Token refresh mechanism

### 2. Resource Management (Resource Service)
- **Customers**: CRUD with deletion approval workflow
- **Technicians**: Simple CRUD for assignment purposes

### 3. Project Management (Operations Service)
- Direct project creation linked to customers
- Linear status flow: DRAFT → PENDING_SCHEDULE → IN_PROGRESS → COMPLETED
- Manual scheduling with date/time
- Technician assignment (multiselect)
- Customer/technician data snapshots

## User Flows

### Manager Flow
1. Login
2. Create/manage customers and technicians
3. Create project → Select customer → Fill details
4. Set schedule and assign technicians
5. Update project status as work progresses
6. Mark project as completed

### Admin Flow
- All manager capabilities
- Approve/reject deletion requests for:
  - Customers (from Resource Service)
  - Projects (from Operations Service)
- Direct deletion of technicians

## API Documentation

Each service has its own README:
- [Identity Service](./backend-api/identity-service/README.md)
- [Resource Service](./backend-api/resource-service/README.md)
- [Operations Service](./backend-api/operations-service/README.md)

## Deletion Workflow

### Customer/Project Deletion
1. **Manager** requests deletion → Status: `PENDING_APPROVAL`
2. **Admin** approves → Soft delete (`deleted_at` timestamp)
3. **Admin** rejects → Status returns to `NONE`

### Technician Deletion
- **Admin** can delete directly (soft delete)

## Development

### Environment Variables
Each service requires a `.env` file. See `.env.example` in each service folder.

### Running All Services
```bash
# Terminal 1
cd backend-api/identity-service && npm run dev

# Terminal 2
cd backend-api/resource-service && npm run dev

# Terminal 3
cd backend-api/operations-service && npm run dev
```

## Security

- All inter-service communication validates JWT tokens via Identity Service
- Passwords hashed with bcrypt
- Role-based access control on all endpoints
- Soft deletes prevent data loss

## Status

- ✅ Identity Service (Complete)
- ✅ Resource Service (Complete)
- ✅ Operations Service (Complete)
- ✅ Frontend (Complete)
- ⏳ Nginx Gateway (Pending)

## Frontend

Modern Next.js 14 application with Monday.com-inspired design.

### Quick Start
```bash
cd frontend-app
npm install
npm run dev      # Start on port 3000
```

### Features
- **Dashboard**: Stats widgets, project health battery, today's schedule
- **Projects Board**: Data grid with status pills, filters, search
- **Customers**: CRUD with deletion approval workflow
- **Technicians**: Card grid with availability filters

### Tech Stack
- Next.js 14 (App Router)
- Tailwind CSS 
- SWR for data fetching
- Lucide React icons

See [Frontend README](./frontend-app/README.md) for more details.

## License

ISC
