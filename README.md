# 🎯 SlotSwapper - Peer-to-Peer Time Slot Swapping Platform

A full-stack web application that enables users to manage their time slots and seamlessly swap them with peers in a secure, atomic manner.

```
┌─────────────────────────────────────────────────┐
│         SLOTSWAPPER ARCHITECTURE               │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────────────┐      ┌────────────────┐ │
│  │   FRONTEND       │      │    BACKEND     │ │
│  │  React + Vite    │◄────►│  Express + TS  │ │
│  │  Tailwind CSS    │      │                │ │
│  │  TanStack Query  │      │  Prisma ORM    │ │
│  └──────────────────┘      │  PostgreSQL    │ │
│                            │                │ │
│                            │  Socket.IO     │ │
│                            │  (Realtime)    │ │
│                            └────────────────┘ │
│                                   │            │
│                            ┌──────▼───────┐   │
│                            │  PostgreSQL  │   │
│                            │  Database    │   │
│                            └──────────────┘   │
│                                                 │
└─────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone and navigate
cd /Users/adarshvashistha/Desktop/Assignment

# Copy environment file
cp .env.example .env

# Start the entire stack
make docker-up

# The app will be available at:
# - Frontend: http://localhost:5173
# - Backend API: http://localhost:4000/api
# - Database: localhost:5432
```

### Option 2: Manual Setup

```bash
# 1. Install backend dependencies
cd backend
npm install
npx prisma migrate dev
npm run seed
npm run dev

# 2. In another terminal, install frontend dependencies
cd frontend
npm install
npm run dev
```

## 📋 Prerequisites

- **Node.js** 18+
- **npm** or **yarn**
- **PostgreSQL** 14+ (or use Docker)
- **Docker & Docker Compose** (optional, for containerized setup)

## 📁 Project Structure

```
slotswapper/
├── backend/                      # Express API server
│   ├── src/
│   │   ├── auth/                 # JWT & password hashing
│   │   ├── validation/           # Zod validation schemas
│   │   ├── modules/              # Business logic (controllers & routes)
│   │   ├── sockets/              # Socket.IO realtime (optional)
│   │   ├── tests/                # Jest & Supertest specs
│   │   ├── index.ts              # App entry point
│   │   ├── server.ts             # Express setup
│   │   ├── env.ts                # Environment variables
│   │   └── db.ts                 # Prisma client
│   ├── prisma/
│   │   └── schema.prisma         # Database schema
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                     # React UI
│   ├── src/
│   │   ├── api/                  # HTTP client & API calls
│   │   ├── store/                # Zustand state management
│   │   ├── components/           # Reusable React components
│   │   ├── pages/                # Page components
│   │   ├── styles/               # Tailwind CSS & global styles
│   │   ├── App.tsx               # Main app component
│   │   └── main.tsx              # React entry point
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── docker-compose.yml            # Multi-container orchestration
├── Makefile                       # Development commands
├── README.md                      # This file
└── .env.example                   # Environment template
```

## 🗄️ Database Schema

### User
```sql
User {
  id: String (primary key)
  name: String
  email: String (unique)
  passwordHash: String
  createdAt: DateTime
}
```

### Event
```sql
Event {
  id: String (primary key)
  title: String
  startTime: DateTime
  endTime: DateTime
  status: Enum (BUSY | SWAPPABLE | SWAP_PENDING)
  ownerId: String (foreign key)
  createdAt: DateTime
  updatedAt: DateTime
}
```

### SwapRequest
```sql
SwapRequest {
  id: String (primary key)
  mySlotId: String (foreign key to Event)
  theirSlotId: String (foreign key to Event)
  requesterId: String (foreign key to User)
  responderId: String (foreign key to User)
  status: Enum (PENDING | ACCEPTED | REJECTED | CANCELLED)
  createdAt: DateTime
  decidedAt: DateTime (nullable)
}
```

## 🔗 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create new user account |
| POST | `/api/auth/login` | Authenticate & receive JWT |
| GET | `/api/auth/me` | Get current user profile |

**Auth Example:**
```bash
# Signup
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice",
    "email": "alice@example.com",
    "password": "SecurePass123"
  }'

# Response: { token: "eyJhbGc...", user: { id, name, email } }
```

### Events (CRUD)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List my events |
| POST | `/api/events` | Create new event (defaults to BUSY) |
| PUT | `/api/events/:id` | Update event or toggle SWAPPABLE |
| DELETE | `/api/events/:id` | Delete event |

**Events Example:**
```bash
# Create event
curl -X POST http://localhost:4000/api/events \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Team Meeting",
    "startTime": "2025-11-15T10:00:00Z",
    "endTime": "2025-11-15T11:00:00Z"
  }'

# Mark as swappable
curl -X PUT http://localhost:4000/api/events/event-id \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{ "status": "SWAPPABLE" }'
```

### Swappable Marketplace

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/swappable-slots` | Browse other users' swappable slots |

**Query Parameters:**
- `dateFrom` (ISO date): Filter slots from this date
- `dateTo` (ISO date): Filter slots until this date
- `ownerName` (string): Filter by owner name

### Swap Flow (Core)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/swap-request` | Create swap request |
| POST | `/api/swap-response/:requestId` | Accept or reject request |
| GET | `/api/swap-requests` | Get my swap requests (incoming & outgoing) |

**Swap Flow Example:**
```bash
# 1. Request a swap
curl -X POST http://localhost:4000/api/swap-request \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "mySlotId": "event-123",
    "theirSlotId": "event-456"
  }'
# Response: { id: "swap-request-id", status: "PENDING", ... }

# 2. Respond to request (as respondent)
curl -X POST http://localhost:4000/api/swap-response/swap-request-id \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{ "accept": true }'
# If accepted: Both events swap owners and become BUSY
```

## 🧪 Testing

```bash
# Run all tests
make test

# Run backend tests only
make test-backend

# Run with coverage
cd backend && npm run test:cov
```

**Tests Include:**
- ✅ Auth utilities (hash, compare, JWT)
- ✅ Validation schemas
- ✅ Auth flow (signup, login)
- ✅ Event CRUD operations
- ✅ Swap request & response (happy path & rejection)
- ✅ Concurrency: prevent swaps on SWAP_PENDING slots
- ✅ Atomic transactions for swaps

## 🔐 Security

- **JWT Authentication**: Bearer tokens with HS256
- **Password Hashing**: bcrypt with 10 rounds
- **Protected Routes**: Middleware validates JWT on all protected endpoints
- **Atomic Transactions**: Prisma `$transaction()` ensures data consistency during swaps
- **Input Validation**: Zod schemas validate all user input
- **CORS**: Configured for frontend origin

## 🚀 Development Commands

```bash
# Start development environment
make dev

# Start backend only
make dev-backend

# Start frontend only
make dev-frontend

# Run tests
make test

# Seed database
make seed

# Run migrations
make migrate

# Build for production
make build

# Format code
make format

# Lint code
make lint

# Docker operations
make docker-up
make docker-down
```

## 🔄 Swap Flow: Step-by-Step

1. **User A** marks their calendar slot as `SWAPPABLE`
2. **User B** views the marketplace and sees User A's slot
3. **User B** clicks "Request Swap" and selects one of their `SWAPPABLE` slots
4. **System** creates `SwapRequest` with status `PENDING`
5. **System** marks both slots as `SWAP_PENDING` (locks them)
6. **User A** receives notification and views the request
7. **User A** clicks "Accept" or "Reject"
   - **If Rejected:** Both slots return to `SWAPPABLE`, request marked `REJECTED`
   - **If Accepted:**
     - Atomic transaction: Swap event owners
     - Both events become `BUSY`
     - Request marked `ACCEPTED`
     - Both users notified

## ⚡ Realtime Features (Socket.IO - Bonus)

When enabled, the backend broadcasts:
- **new-swap-request**: Notify responder of incoming request
- **swap-response**: Notify requester of acceptance/rejection
- **event-updated**: Notify affected users of event status changes

Frontend displays toast notifications for these events.

## 📝 Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/slotswapper
JWT_SECRET=your_super_secret_key_min_32_chars
PORT=4000
NODE_ENV=development
```

### Frontend (.env.local)
```env
VITE_API_BASE_URL=http://localhost:4000/api
```

## 🐛 Troubleshooting

### Port already in use
```bash
# Kill process on port 5173 (frontend)
lsof -ti:5173 | xargs kill -9

# Kill process on port 4000 (backend)
lsof -ti:4000 | xargs kill -9
```

### Database connection error
```bash
# Ensure PostgreSQL is running
docker ps | grep postgres

# Reset database
cd backend && npx prisma migrate reset
```

### Frontend not connecting to backend
- Check `VITE_API_BASE_URL` in frontend `.env.local`
- Ensure backend is running on port 4000
- Check CORS configuration in `backend/src/server.ts`

### Tests failing
```bash
# Clear and reset test database
cd backend && npm run test:reset

# Run tests with verbose output
cd backend && npm test -- --verbose
```

## 📚 Demo Credentials

After running seed (`make seed`), use these credentials:

| User | Email | Password |
|------|-------|----------|
| Alice | alice@example.com | Alice123! |
| Bob | bob@example.com | Bob123! |
| Charlie | charlie@example.com | Charlie123! |

## 🎬 Quick Demo Walkthrough

1. **Start the app**: `make docker-up`
2. **Login as Alice**: alice@example.com / Alice123!
3. **Create an event**: Dashboard → "New Event" → fill form → save
4. **Mark as swappable**: Click event → "Make Swappable" toggle
5. **View marketplace**: Click "Marketplace" → see other users' slots
6. **Request swap**: Select a slot → "Request Swap" → choose your slot → submit
7. **Accept/Reject**: Go to "Requests" → view incoming offers → Accept/Reject
8. **Verify swap**: After acceptance, both events should change owners and show as BUSY

---

## 📖 Reviewers' Guide

### Key Files for Review

**Backend Core Logic:**
- `backend/src/modules/swaps.controller.ts` - Swap request/response logic with atomic transactions
- `backend/src/auth/` - JWT and password hashing implementation
- `backend/prisma/schema.prisma` - Database design with indexes

**Tests:**
- `backend/src/tests/swaps.test.ts` - Comprehensive swap flow tests including atomicity
- `backend/src/tests/auth.test.ts` - Authentication tests
- `backend/src/tests/events.test.ts` - Event CRUD tests

**Frontend State Management:**
- `frontend/src/store/auth.ts` - Zustand store for auth state
- `frontend/src/components/SwapRequestModal.tsx` - Swap request UI logic

**API Communication:**
- `frontend/src/api/client.ts` - HTTP client and API endpoints

### How to Test Swap Flow Quickly

```bash
# 1. Start the app
make docker-up

# 2. In another terminal, run tests
cd backend && npm test -- --testNamePattern="swap"

# 3. Or manually via frontend:
#    - Login as Alice
#    - Create event, mark as SWAPPABLE
#    - Logout, login as Bob
#    - Go to Marketplace, request swap
#    - Logout, login as Alice
#    - Accept request
#    - Verify both events swapped owners and are now BUSY
```

### Acceptance Criteria Verification

- ✅ **Auth**: JWT tokens protect all APIs
- ✅ **CRUD**: Users can only manage their own events
- ✅ **Marketplace**: `/swappable-slots` excludes user's own events
- ✅ **Swap Lock**: Valid swap-request sets both to SWAP_PENDING
- ✅ **Atomic Swap**: Acceptance swaps owners in single transaction
- ✅ **Rejection**: Rejection restores slots to SWAPPABLE
- ✅ **Frontend**: Uses TanStack Query for auto-updating state
- ✅ **Tests**: All tests pass, covering happy paths and edge cases

---

## 📞 Support

For issues or questions:
1. Check the **Troubleshooting** section above
2. Review the **Acceptance Criteria Verification** section
3. Run tests to validate the system: `make test`

---

**Built with ❤️ | Production-Ready | Full-Stack JavaScript/TypeScript**