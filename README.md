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

**Required Software:**
- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Database** - One of:
  - MariaDB/MySQL 10+ (traditional)
  - **Dolt** (recommended for beginners - single binary, no install)

### Option A: Using Dolt (Easiest - No Database Install)

Dolt is a MySQL-compatible database written in Go. Single binary, just run it.

```bash
# 1. Install Dolt database
cd db
python install_dolt.py    # Downloads and installs Dolt

# 2. Start Dolt server (keep this terminal open)
dolt sql-server --port=3306

# 3. Create databases (in another terminal)
dolt sql -q "CREATE DATABASE shi_identity; CREATE DATABASE shi_resource; CREATE DATABASE shi_operations;"
```

### Option B: Using MariaDB/MySQL (Traditional)

If you already have MariaDB/MySQL installed:

```sql
-- Run in your MySQL client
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

**Default Users (login with email):**
- Admin: `admin@shi-app.com` / `admin123`
- Manager: `manager@shi-app.com` / `manager123`

### 3. Resource Service
```bash
cd backend-api/resource-service
npm install
cp .env.example .env
# Edit .env
npm run seed     # Create sample customers and technicians
npm run dev      # Start on port 3002
```

**Sample Data Created:**
- 3 Customers (PL0001-PL0003)
- 4 Technicians (TK0001-TK0004)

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
- Role-based access control (`admin`, `project_manager`)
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

### Project Manager Flow (`project_manager` role)
1. Login with email
2. Create/manage customers and technicians
3. Create project → Select customer → Fill details
4. Set schedule and assign technicians
5. Update project status as work progresses
6. Mark project as completed

### Admin Flow (`admin` role)
- All project_manager capabilities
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

## Complete Setup Guide (For Beginners)

If you're new to development, follow these steps exactly:

### Step 1: Install Node.js
1. Go to https://nodejs.org/
2. Download the LTS version
3. Run installer, click Next through everything
4. Verify: Open terminal, type `node --version` (should show v18 or higher)

### Step 2: Install Database (Dolt)
```bash
# Open terminal in project folder
cd db
python install_dolt.py
# Restart your terminal after this!
```

### Step 3: Start Database
```bash
# In terminal 1 (keep this open!)
cd db
dolt sql-server --port=3306
```

### Step 4: Create Databases
```bash
# In terminal 2
dolt sql -q "CREATE DATABASE shi_identity; CREATE DATABASE shi_resource; CREATE DATABASE shi_operations;"
```

### Step 5: Setup Each Service

**Terminal 3 - Identity Service:**
```bash
cd backend-api/identity-service
npm install
cp .env.example .env
npm run seed
npm run dev
```

**Terminal 4 - Resource Service:**
```bash
cd backend-api/resource-service
npm install
cp .env.example .env
npm run seed
npm run dev
```

**Terminal 5 - Operations Service:**
```bash
cd backend-api/operations-service
npm install
cp .env.example .env
npm run dev
```

**Terminal 6 - Frontend:**
```bash
cd frontend-app
npm install
npm run dev
```

### Step 6: Access the App
Open browser: http://localhost:3000

Login with:
- Email: `admin@shi-app.com`
- Password: `admin123`

---

## Troubleshooting

### "npm not found"
Node.js not installed. Download from https://nodejs.org/

### "ECONNREFUSED" or "Database connection failed"
Database not running. Make sure `dolt sql-server` is running in a terminal.

### "Port already in use"
Another app using that port. Either:
- Close the other app
- Change port in `.env` file

### "Module not found"
Run `npm install` in that service folder.

### Login doesn't work
1. Make sure identity-service is running (`npm run dev`)
2. Make sure you ran `npm run seed`
3. Use **email** not username: `admin@shi-app.com`

## License

ISC
