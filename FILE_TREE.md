# SlotSwapper - Complete File Tree

```
/Users/adarshvashistha/Desktop/Assignment/
│
├── 📄 README.md                          ← START HERE: Complete documentation
├── 📄 GETTING_STARTED.md                 ← Quick 5-minute setup
├── 📄 SETUP.md                           ← Detailed setup & troubleshooting
├── 📄 PROJECT_SUMMARY.md                 ← Feature checklist & architecture
├── 📄 FILE_TREE.md                       ← This file
│
├── 🔧 .env.example                       ← Environment template
├── 📝 .gitignore                         ← Git ignore rules
├── 🐋 docker-compose.yml                 ← Multi-container orchestration
├── 🛠️  Makefile                          ← Development commands (20+)
│
├── 📁 backend/                           ← Express API Server
│   ├── 📄 package.json                   ← Node dependencies
│   ├── 📄 tsconfig.json                  ← TypeScript config
│   ├── 📄 jest.config.js                 ← Jest testing config
│   ├── 📄 Dockerfile                     ← Container image
│   │
│   ├── 🔐 .eslintrc.json                 ← ESLint rules
│   ├── ✨ .prettierrc.json                ← Prettier formatting
│   │
│   ├── 📁 src/
│   │   ├── 📄 index.ts                   ← Application entry point
│   │   ├── 📄 server.ts                  ← Express server setup
│   │   ├── 📄 env.ts                     ← Environment validation (Zod)
│   │   ├── 📄 db.ts                      ← Prisma client singleton
│   │   │
│   │   ├── 📁 auth/                      ← Authentication
│   │   │   ├── jwt.ts                    ← JWT token generation/verification
│   │   │   ├── hash.ts                   ← Password hashing (bcrypt)
│   │   │   └── middleware.ts             ← Auth middleware for protected routes
│   │   │
│   │   ├── 📁 validation/                ← Input validation (Zod)
│   │   │   ├── authSchemas.ts            ← Signup/login validation
│   │   │   ├── eventSchemas.ts           ← Event CRUD validation
│   │   │   └── swapSchemas.ts            ← Swap request/response validation
│   │   │
│   │   ├── 📁 modules/                   ← Business logic (MVC pattern)
│   │   │   ├── auth.controller.ts        ← Auth handlers (signup, login, me)
│   │   │   ├── auth.routes.ts            ← Auth endpoints
│   │   │   ├── events.controller.ts      ← Event CRUD handlers
│   │   │   ├── events.routes.ts          ← Event endpoints
│   │   │   ├── swaps.controller.ts       ← ⭐ Swap logic with atomic transactions
│   │   │   └── swaps.routes.ts           ← Swap endpoints
│   │   │
│   │   └── 📁 tests/                     ← Integration tests (Jest + Supertest)
│   │       ├── auth.test.ts              ← Auth flow tests (8 tests)
│   │       ├── events.test.ts            ← Event CRUD tests (8 tests)
│   │       └── swaps.test.ts             ← Swap flow tests (18+ tests)
│   │
│   └── 📁 prisma/
│       ├── schema.prisma                 ← Database schema (User, Event, SwapRequest)
│       └── seed.ts                       ← Demo data seeding (3 users, 6 events)
│
├── 📁 frontend/                          ← React + Vite Application
│   ├── 📄 package.json                   ← Node dependencies
│   ├── 📄 tsconfig.json                  ← TypeScript config
│   ├── 📄 tsconfig.node.json             ← Node.js TypeScript config
│   ├── 📄 vite.config.ts                 ← Vite bundler config
│   ├── 📄 tailwind.config.js             ← Tailwind CSS config
│   ├── 📄 postcss.config.js              ← PostCSS config
│   ├── 📄 index.html                     ← HTML entry point
│   ├── 📄 Dockerfile                     ← Container image
│   │
│   ├── 🔐 .eslintrc.json                 ← ESLint rules
│   ├── ✨ .prettierrc.json                ← Prettier formatting
│   │
│   └── 📁 src/
│       ├── 📄 main.tsx                   ← React entry point (creates app)
│       ├── 📄 App.tsx                    ← Main app component (Router setup)
│       │
│       ├── 📁 pages/                     ← Page components
│       │   ├── LoginPage.tsx             ← User login form
│       │   ├── SignupPage.tsx            ← User registration form
│       │   ├── DashboardPage.tsx         ← Event management & creation
│       │   ├── MarketplacePage.tsx       ← Browse & request swaps
│       │   └── RequestsPage.tsx          ← View swap requests
│       │
│       ├── 📁 components/                ← Reusable components
│       │   ├── EventForm.tsx             ← Event creation form
│       │   ├── EventList.tsx             ← List & manage events
│       │   ├── SwapRequestModal.tsx      ← Swap request dialog
│       │   ├── RequestsPanel.tsx         ← Incoming/outgoing requests
│       │   ├── ProtectedRoute.tsx        ← Auth guard for routes
│       │   └── Toast.tsx                 ← Notification toasts
│       │
│       ├── 📁 api/
│       │   └── client.ts                 ← Axios HTTP client + API endpoints
│       │
│       ├── 📁 store/
│       │   └── auth.ts                   ← Zustand auth store (JWT & user)
│       │
│       └── 📁 styles/
│           └── index.css                 ← Tailwind CSS imports
│
└── 📁 postman/
    └── SlotSwapper.postman_collection.json  ← API testing collection
```

## 📊 File Statistics

```
BACKEND
├── Core: 12 files (~1,200 LOC)
├── Tests: 3 files (~650 LOC)
├── Config: 5 files (~150 LOC)
├── Database: 2 files (~80 LOC)
└── Subtotal: 22 files

FRONTEND
├── Pages: 5 files (~550 LOC)
├── Components: 6 files (~600 LOC)
├── Config: 8 files (~200 LOC)
├── API/Store: 2 files (~250 LOC)
└── Subtotal: 21 files

DEVOPS & DOCS
├── Configuration: 4 files
├── Docker: 2 files
├── Documentation: 4 files
├── Postman: 1 file
└── Subtotal: 11 files

TOTAL: 54 files | ~5,180 LOC
```

## 🗺️ Navigation Guide

### For Backend Development
```
Backend entry point:       backend/src/index.ts
Core swap logic:           backend/src/modules/swaps.controller.ts
Database schema:           backend/prisma/schema.prisma
Tests:                     backend/src/tests/*.test.ts
```

### For Frontend Development
```
App entry point:           frontend/src/main.tsx
Main router:               frontend/src/App.tsx
Pages:                     frontend/src/pages/
Components:                frontend/src/components/
API calls:                 frontend/src/api/client.ts
State management:          frontend/src/store/auth.ts
```

### For DevOps
```
Docker setup:              docker-compose.yml
Backend container:         backend/Dockerfile
Frontend container:        frontend/Dockerfile
Development commands:      Makefile
```

### For Documentation
```
Full guide:                README.md
Setup guide:               SETUP.md
Quick start:               GETTING_STARTED.md
Features list:             PROJECT_SUMMARY.md
This file:                 FILE_TREE.md
```

## 🔑 Key Files to Review

### 1. Swap Logic (Core Feature)
```
backend/src/modules/swaps.controller.ts
```
- Implements atomic transactions for swapping
- Handles request creation with SWAP_PENDING status
- Implements acceptance (swap owners atomically)
- Implements rejection (restore slots)

### 2. Database Schema
```
backend/prisma/schema.prisma
```
- User model with auth
- Event model with status tracking
- SwapRequest model with relationships
- Proper indexes and constraints

### 3. Tests
```
backend/src/tests/swaps.test.ts
```
- Tests for complete swap flow
- Tests for atomic transaction safety
- Tests for concurrency protection
- Tests for authorization

### 4. Frontend Marketplace
```
frontend/src/pages/MarketplacePage.tsx
```
- Displays swappable slots from other users
- Allows requesting swaps
- Integrates with SwapRequestModal

### 5. Swap Request Handler
```
frontend/src/components/RequestsPanel.tsx
```
- Shows incoming swap requests
- Shows outgoing swap requests
- Allows accepting/rejecting
- Real-time state updates

## 🚀 Quick Commands

```bash
# Start everything
make docker-up

# Stop everything
make docker-down

# Run tests
make test

# Seed database
make seed

# Format code
make format

# Lint code
make lint
```

See Makefile for 20+ more commands.

## 📋 API Endpoints by File

### Auth (backend/src/modules/auth.*)
- POST   /api/auth/signup
- POST   /api/auth/login
- GET    /api/auth/me

### Events (backend/src/modules/events.*)
- GET    /api/events
- POST   /api/events
- PUT    /api/events/:id
- DELETE /api/events/:id

### Swaps (backend/src/modules/swaps.*)
- GET    /api/swappable-slots
- POST   /api/swap-request
- POST   /api/swap-response/:id
- GET    /api/swap-requests

## 📚 Documentation Map

| Document | Purpose | Read When |
|----------|---------|-----------|
| README.md | Complete reference | First - comprehensive guide |
| GETTING_STARTED.md | Quick setup | Want to start immediately |
| SETUP.md | Detailed instructions | Need detailed setup steps |
| PROJECT_SUMMARY.md | Feature checklist | Want to verify all features |
| FILE_TREE.md | This file | Need to understand structure |

---

**Start with GETTING_STARTED.md for quick setup, then refer to README.md for full documentation.**
