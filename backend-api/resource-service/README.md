# Resource Service - shi_app

Master data management service for customers and technicians.

## Features
- Customer CRUD with deletion approval workflow
- Technician CRUD (stateless data)
- Role-based access control (ADMIN, MANAGER)
- Token validation via Identity Service

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env`:
```env
PORT=3002
DB_HOST=localhost
DB_PORT=3306
DB_NAME=shi_resource
DB_USER=root
DB_PASSWORD=your_password

IDENTITY_SERVICE_URL=http://localhost:3001
```

### 3. Create Database
```sql
CREATE DATABASE shi_resource;
```

### 4. Start Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### Customers

#### GET /api/customers
Get all customers (excludes deleted and pending deletion).

**Auth:** Required  
**Query:** `?search=keyword`

#### GET /api/customers/:id
Get customer by ID.

**Auth:** Required

#### POST /api/customers
Create new customer.

**Auth:** ADMIN, MANAGER  
**Body:**
```json
{
  "name": "Customer Name",
  "address": "Customer Address",
  "phone": "1234567890"
}
```

#### PUT /api/customers/:id
Update customer.

**Auth:** ADMIN, MANAGER  
**Body:** Same as create

#### DELETE /api/customers/:id
Request customer deletion (Manager sets to PENDING_APPROVAL).

**Auth:** MANAGER

#### GET /api/customers/pending/deletions
Get customers pending deletion approval.

**Auth:** ADMIN

#### POST /api/customers/:id/approve-delete
Approve customer deletion (soft delete).

**Auth:** ADMIN

#### POST /api/customers/:id/reject-delete
Reject customer deletion (reset to NONE).

**Auth:** ADMIN

### Technicians

#### GET /api/technicians
Get all technicians.

**Auth:** Required  
**Query:** `?search=keyword`

#### GET /api/technicians/:id
Get technician by ID.

**Auth:** Required

#### POST /api/technicians
Create new technician.

**Auth:** ADMIN, MANAGER  
**Body:**
```json
{
  "name": "Technician Name",
  "specialty": "Electrical"
}
```

#### PUT /api/technicians/:id
Update technician.

**Auth:** ADMIN, MANAGER

#### DELETE /api/technicians/:id
Delete technician (soft delete).

**Auth:** ADMIN

## Deletion Flow

### Customer Deletion Workflow
1. **Manager** clicks "Delete" → Status: `PENDING_APPROVAL`
2. **Admin** approves → `deleted_at` timestamp set (soft delete)
3. **Admin** rejects → Status returns to `NONE`

### Technician Deletion
- **Admin** deletes directly (soft delete)

## Project Structure
```
resource-service/
├── config/
│   └── database.js
├── controllers/
│   ├── customerController.js
│   └── technicianController.js
├── middleware/
│   └── auth.js
├── models/
│   ├── Customer.js
│   ├── Technician.js
│   └── index.js
├── routes/
│   ├── customers.js
│   └── technicians.js
├── .env
├── package.json
└── server.js
```
