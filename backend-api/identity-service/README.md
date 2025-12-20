# Identity Service - shi_app

JWT-based authentication service for the shi_app project.

## Features
- User authentication with JWT (Access + Refresh tokens)
- Role-based authorization (ADMIN, MANAGER)
- Password hashing with bcrypt
- Token validation endpoint for microservices

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and configure:
```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_NAME=shi_identity
DB_USER=root
DB_PASSWORD=your_password

JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=7d
```

### 3. Create Database
```sql
CREATE DATABASE shi_identity;
```

### 4. Seed Database
```bash
npm run seed
```

This will create:
- Roles: ADMIN, MANAGER
- Default admin user: `admin` / `admin123`
- Default manager user: `manager` / `manager123`

### 5. Start Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## API Endpoints

### Public Endpoints

#### POST /api/auth/login
Login and receive tokens.

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "username": "admin",
      "role": "ADMIN"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### POST /api/auth/refresh
Refresh access token using refresh token.

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Protected Endpoints

#### POST /api/auth/validate
Validate access token (for inter-service communication).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Token is valid",
  "data": {
    "user": {
      "userId": 1,
      "username": "admin",
      "role": "ADMIN"
    }
  }
}
```

#### GET /api/auth/me
Get current user information.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "admin",
    "role": "ADMIN"
  }
}
```

### Health Check

#### GET /health
Check service status.

**Response:**
```json
{
  "success": true,
  "message": "Identity Service is running",
  "timestamp": "2025-12-19T12:57:20.000Z"
}
```

## Project Structure
```
identity-service/
├── config/
│   └── database.js       # Database configuration
├── controllers/
│   └── authController.js # Authentication logic
├── middleware/
│   └── auth.js           # JWT middleware
├── models/
│   ├── User.js           # User model
│   ├── Role.js           # Role model
│   └── index.js          # Models index
├── routes/
│   └── auth.js           # Auth routes
├── utils/
│   └── jwt.js            # JWT utilities
├── .env                  # Environment variables
├── .env.example          # Environment template
├── package.json          # Dependencies
├── seed.js               # Database seeder
└── server.js             # Express server
```

## Database Schema

### roles
| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key |
| name | ENUM('ADMIN', 'MANAGER') | Role name |
| createdAt | TIMESTAMP | Created timestamp |
| updatedAt | TIMESTAMP | Updated timestamp |

### users
| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key |
| username | VARCHAR(50) | Unique username |
| password | VARCHAR(255) | Hashed password |
| role_id | INT | Foreign key to roles |
| createdAt | TIMESTAMP | Created timestamp |
| updatedAt | TIMESTAMP | Updated timestamp |
