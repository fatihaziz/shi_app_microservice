# Nginx Gateway Setup

## Overview

Nginx is configured as an API gateway and reverse proxy to route requests to the appropriate microservices.

## Architecture

```
Client → Nginx (Port 8080) → Backend Services
                            ├─ Identity Service (3001)
                            ├─ Resource Service (3002)
                            ├─ Operations Service (3003)
                            └─ Frontend (3000)
```

## Routing Rules

| Path | Target Service | Port |
|------|---------------|------|
| `/api/auth/*` | Identity Service | 3001 |
| `/api/customers/*` | Resource Service | 3002 |
| `/api/technicians/*` | Resource Service | 3002 |
| `/api/projects/*` | Operations Service | 3003 |
| `/api/schedules/*` | Operations Service | 3003 |
| `/*` (all other) | Frontend | 3000 |

## Running with Nginx (Windows)

### Installation

1. **Download Nginx for Windows**:
   - Download from http://nginx.org/en/download.html
   - Extract to `C:\nginx` or your preferred location

2. **Copy Configuration**:
   ```powershell
   Copy-Item gateway\nginx.conf C:\nginx\conf\nginx.conf
   ```

3. **Start Nginx**:
   ```powershell
   cd C:\nginx
   .\nginx.exe
   ```

4. **Access Application**:
   - Frontend: http://localhost:8080
   - API: http://localhost:8080/api/*

5. **Stop Nginx**:
   ```powershell
   .\nginx.exe -s stop
   ```

6. **Reload Configuration** (after changes):
   ```powershell
   .\nginx.exe -s reload
   ```

## Frontend Configuration

Update `frontend-app/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

This tells the frontend to make API calls through Nginx instead of directly to backend services.

## Testing

Test each route:

```powershell
# Health check
curl http://localhost:8080/health

# Frontend
curl http://localhost:8080

# Identity Service
curl http://localhost:8080/api/auth/me

# Resource Service
curl http://localhost:8080/api/customers
curl http://localhost:8080/api/technicians

# Operations Service
curl http://localhost:8080/api/projects
curl http://localhost:8080/api/schedules
```

## Troubleshooting

### Port Already in Use
If port 8080 is already in use, change it in `gateway/nginx.conf`:
```nginx
listen 9000;  # or any available port
```

### Service Connection Errors
Ensure all backend services are running:
```powershell
# Check running processes
Get-Process node
```

### Nginx Logs
Check logs for errors:
- Access log: `C:\nginx\logs\access.log`
- Error log: `C:\nginx\logs\error.log`

## Development Workflow

1. Start all backend services:
   ```powershell
   # Terminal 1 - Identity Service
   cd backend-api/identity-service
   npm run dev

   # Terminal 2 - Resource Service
   cd backend-api/resource-service
   npm run dev

   # Terminal 3 - Operations Service
   cd backend-api/operations-service
   npm run dev

   # Terminal 4 - Frontend
   cd frontend-app
   npm run dev
   ```

2. Start Nginx gateway:
   ```powershell
   cd C:\nginx
   .\nginx.exe
   ```

3. Access application at http://localhost:8080

