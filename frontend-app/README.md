# shi_app Frontend

Modern project management frontend built with Next.js 14, inspired by Monday.com's visual management style.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## 📁 Project Structure

```
src/
├── api/                    # API services & axios config
│   ├── axios.ts            # Axios instances for 3 backends
│   ├── auth.service.ts     # Identity service calls
│   ├── customer.service.ts # Customer CRUD
│   ├── technician.service.ts # Technician CRUD
│   ├── project.service.ts  # Project operations
│   └── index.ts            # Export all services
│
├── components/             # Reusable components
│   ├── layout/             # Sidebar, TopBar
│   ├── ui/                 # StatusCell, AvatarGroup
│   └── index.ts            # Export all components
│
├── hooks/                  # SWR data hooks
│   ├── useAuth.tsx         # Auth context & hook
│   ├── useProjects.ts      # Project data hooks
│   ├── useCustomers.ts     # Customer data hooks
│   ├── useTechnicians.ts   # Technician data hooks
│   └── index.ts            # Export all hooks
│
├── types/                  # TypeScript interfaces
│   ├── api.types.ts        # ApiResponse, Pagination
│   ├── auth.types.ts       # User, Role, LoginRequest
│   ├── customer.types.ts   # Customer entities
│   ├── technician.types.ts # Technician entities
│   ├── project.types.ts    # Project, Schedule, Status
│   └── index.ts            # Export all types
│
├── lib/                    # Utilities
│   └── utils.ts            # cn(), formatDate(), etc.
│
└── app/                    # Next.js App Router pages
    ├── login/              # Login page
    └── (dashboard)/        # Dashboard layout group
        ├── layout.tsx      # Sidebar + TopBar shell
        ├── dashboard/      # Dashboard page
        ├── projects/       # Projects board
        ├── customers/      # Customer management
        └── technicians/    # Technician management
```

## 🎨 Design System

**Colors (Monday.com inspired):**
- Primary: `#4F46E5` (Indigo)
- Sidebar: `#0F172A` (Slate 900)
- Status Pills: Semantic colors per status

**Status Colors:**
| Status | Color |
|--------|-------|
| Draft | Gray |
| Pending Schedule | Purple |
| Scheduled | Blue |
| In Progress | Yellow |
| Completed | Green |
| Cancelled | Red |

## 🔌 API Integration

Configure backend URLs in `src/api/axios.ts`:

```typescript
identityApi   → http://localhost:3001/api
resourceApi   → http://localhost:3002/api
operationsApi → http://localhost:3003/api
```

## 📦 Dependencies

- **Next.js 14** - React framework
- **Tailwind CSS** - Styling
- **SWR** - Data fetching & caching
- **Axios** - HTTP client
- **Lucide React** - Icons
- **Headless UI** - Accessible components

## 🔐 Authentication

JWT-based authentication with localStorage tokens:

```typescript
import { useAuth } from '@/hooks';

const { user, isAuthenticated, login, logout } = useAuth();
```

## 📝 Usage Examples

### Importing Types
```typescript
import type { Project, User, Customer } from '@/types';
import type { ProjectStatus, TechnicianShift } from '@/types';
```

### Using Services
```typescript
import { projectService, customerService } from '@/api';

// Create project
await projectService.create({ title, customer_id, location });

// Update status
await projectService.updateStatus(id, 'IN_PROGRESS');
```

### Using Hooks
```typescript
import { useProjects, useCustomers } from '@/hooks';

const { projects, isLoading, mutate } = useProjects();
const { customers } = useCustomers();
```

### Using Components
```typescript
import { StatusCell, TechnicianAvatarGroup } from '@/components';
// or
import { Sidebar, TopBar } from '@/components/layout';
```

## 🧪 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shi-app.com | admin123 |
| Manager | manager@shi-app.com | manager123 |
