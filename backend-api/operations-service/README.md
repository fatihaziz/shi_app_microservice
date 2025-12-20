# Operations Service - shi_app

Project management service for shi_app.

## Features
- Direct project creation linked to customers
- Linear status flow: DRAFT → PENDING_SCHEDULE → IN_PROGRESS → COMPLETED
- Manual scheduling with technician assignment
- Customer and technician data snapshots
- Deletion approval workflow

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env`:
```env
PORT=3003
DB_HOST=localhost
DB_PORT=3306
DB_NAME=shi_operations
DB_USER=root
DB_PASSWORD=your_password

IDENTITY_SERVICE_URL=http://localhost:3001
RESOURCE_SERVICE_URL=http://localhost:3002
```

### 3. Create Database
```sql
CREATE DATABASE shi_operations;
```

### 4. Start Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### Projects

#### GET /api/projects
Get all projects.

**Auth:** Required  
**Query:** `?status=DRAFT&search=keyword`

#### GET /api/projects/:id
Get project by ID with schedule and technicians.

**Auth:** Required

#### POST /api/projects
Create new project linked to customer.

**Auth:** ADMIN, MANAGER  
**Body:**
```json
{
  "customer_id": 1,
  "title": "Network Installation",
  "description": "Install fiber optic network",
  "location": "Custom location or defaults to customer address"
}
```

#### PUT /api/projects/:id
Update project basic info.

**Auth:** ADMIN, MANAGER  
**Body:**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "location": "Updated location"
}
```

#### PUT /api/projects/:id/status
Update project status (manual flow).

**Auth:** ADMIN, MANAGER  
**Body:**
```json
{
  "status": "IN_PROGRESS"
}
```

**Valid statuses:** DRAFT, PENDING_SCHEDULE, IN_PROGRESS, COMPLETED

#### PUT /api/projects/:id/schedule
Update schedule and assign technicians.

**Auth:** ADMIN, MANAGER  
**Body:**
```json
{
  "start_time": "2025-12-20T08:00:00Z",
  "end_time": "2025-12-20T17:00:00Z",
  "technician_ids": [1, 2, 3]
}
```

#### DELETE /api/projects/:id
Request project deletion (Manager).

**Auth:** MANAGER

#### POST /api/projects/:id/approve-delete
Approve project deletion (Admin).

**Auth:** ADMIN

## User Flow

1. **Manager** logs in and creates a project by selecting a customer
2. **Manager** sets schedule and assigns technicians
3. **Manager** changes status to PENDING_SCHEDULE
4. Work begins, status → IN_PROGRESS
5. Work completes, status → COMPLETED

## Project Structure
```
operations-service/
├── config/
│   └── database.js
├── controllers/
│   └── projectController.js
├── middleware/
│   └── auth.js
├── models/
│   ├── Project.js
│   ├── Schedule.js
│   ├── ProjectTechnician.js
│   └── index.js
├── routes/
│   └── projects.js
├── .env
├── package.json
└── server.js
```

## Database Schema

### projects
- Direct link to customer via `customer_id`
- Customer snapshot stored as JSON
- Status flow management
- Deletion approval workflow

### schedules
- One-to-one with project
- Manual time entry

### project_technicians
- Many technicians per project
- Technician snapshot stored as JSON
