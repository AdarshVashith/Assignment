# SlotSwapper - Setup & Development Guide

## 📦 Project Overview

**SlotSwapper** is a complete full-stack application for peer-to-peer time-slot swapping built with:
- Backend: Express + TypeScript + PostgreSQL + Prisma
- Frontend: React + TypeScript + Vite + Tailwind CSS
- DevOps: Docker + Docker Compose

## 🚀 Quick Start (Recommended)

### Prerequisites
- Docker & Docker Compose installed
- OR: Node.js 18+, npm, and PostgreSQL

### Option 1: Docker (Easiest)

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Start the full stack
make docker-up

# 3. Access the application
# Frontend: http://localhost:5173
# Backend API: http://localhost:4000/api
```

The system will:
- Create PostgreSQL database
- Run migrations
- Seed demo data
- Start backend API
- Start frontend dev server

### Option 2: Manual Setup

#### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp ../.env.example .env

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database with demo data
npm run seed

# Start development server
npm run dev

# Server will run on http://localhost:4000
```

#### 2. Frontend Setup (in a new terminal)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Frontend will run on http://localhost:5173
```

## 🧪 Testing

### Run All Tests
```bash
make test
```

### Run Backend Tests Only
```bash
cd backend && npm test
```

### Run with Coverage
```bash
cd backend && npm run test:cov
```

## 📊 Project Structure

```
slotswapper/
├── backend/                          # Express API
│   ├── src/
│   │   ├── auth/                     # JWT & password utilities
│   │   │   ├── jwt.ts               # JWT token generation/verification
│   │   │   ├── hash.ts              # Password hashing
│   │   │   └── middleware.ts        # Auth middleware
│   │   ├── validation/              # Zod validation schemas
│   │   │   ├── authSchemas.ts
│   │   │   ├── eventSchemas.ts
│   │   │   └── swapSchemas.ts
│   │   ├── modules/                 # Business logic
│   │   │   ├── auth.controller.ts   # Auth endpoints
│   │   │   ├── auth.routes.ts
│   │   │   ├── events.controller.ts # Event CRUD
│   │   │   ├── events.routes.ts
│   │   │   ├── swaps.controller.ts  # Swap logic (atomic transactions)
│   │   │   └── swaps.routes.ts
│   │   ├── tests/                   # Jest + Supertest
│   │   │   ├── auth.test.ts
│   │   │   ├── events.test.ts
│   │   │   └── swaps.test.ts
│   │   ├── server.ts                # Express setup
│   │   ├── index.ts                 # Entry point
│   │   ├── env.ts                   # Environment validation
│   │   └── db.ts                    # Prisma client
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema
│   │   └── seed.ts                  # Database seeding
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                         # React UI
│   ├── src/
│   │   ├── api/
│   │   │   └── client.ts            # HTTP client & API calls
│   │   ├── store/
│   │   │   └── auth.ts              # Zustand auth store
│   │   ├── components/
│   │   │   ├── EventForm.tsx        # Event creation
│   │   │   ├── EventList.tsx        # Event management
│   │   │   ├── SwapRequestModal.tsx # Swap request UI
│   │   │   ├── RequestsPanel.tsx    # Swap requests display
│   │   │   ├── ProtectedRoute.tsx   # Auth guard
│   │   │   └── Toast.tsx            # Notifications
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── SignupPage.tsx
│   │   │   ├── DashboardPage.tsx    # Event management
│   │   │   ├── MarketplacePage.tsx  # Browse swappable slots
│   │   │   └── RequestsPage.tsx     # View swap requests
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── App.tsx                  # Router setup
│   │   └── main.tsx                 # React entry point
│   ├── package.json
│   └── vite.config.ts
│
├── docker-compose.yml               # Multi-container setup
├── Makefile                         # Development commands
├── README.md                        # Full documentation
├── SETUP.md                         # This file
├── .env.example                     # Environment template
├── .gitignore
└── postman/
    └── SlotSwapper.postman_collection.json
```

## 🗄️ Database Schema

### User
- `id`: Primary key (CUID)
- `name`: User name
- `email`: Unique email
- `passwordHash`: Bcrypt hash
- `createdAt`: Timestamp

### Event
- `id`: Primary key
- `title`: Event name
- `startTime`: Start datetime
- `endTime`: End datetime
- `status`: BUSY | SWAPPABLE | SWAP_PENDING
- `ownerId`: Foreign key to User
- Indexes: status, ownerId, startTime

### SwapRequest
- `id`: Primary key
- `mySlotId`: User A's event
- `theirSlotId`: User B's event
- `requesterId`: User A
- `responderId`: User B
- `status`: PENDING | ACCEPTED | REJECTED | CANCELLED
- `createdAt`: Request time
- `decidedAt`: Response time
- Indexes: status, requesterId, responderId

## 🔄 Core Swap Flow

1. **User A** marks slot as `SWAPPABLE`
2. **User B** views marketplace, sees User A's slot
3. **User B** requests swap:
   - Creates `SwapRequest(PENDING)`
   - Both slots → `SWAP_PENDING`
4. **User A** responds:
   - **If Accept:**
     - Single atomic transaction:
       - Swap event owners
       - Both events → `BUSY`
       - Request → `ACCEPTED`
   - **If Reject:**
     - Both slots → `SWAPPABLE`
     - Request → `REJECTED`

## 🔐 Security Features

- ✅ JWT Bearer tokens (HS256)
- ✅ Bcrypt password hashing (10 rounds)
- ✅ Protected routes with middleware
- ✅ Atomic database transactions for swaps
- ✅ Input validation with Zod
- ✅ Ownership verification for all updates
- ✅ CORS configured

## 📝 Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/slotswapper
JWT_SECRET=your_super_secret_key_min_32_chars
PORT=4000
NODE_ENV=development
```

### Frontend (.env.local in frontend/)
```env
VITE_API_BASE_URL=http://localhost:4000/api
```

## 🧪 Test Coverage

### Unit Tests
- ✅ Password hashing (bcrypt)
- ✅ JWT creation/verification
- ✅ Zod validation schemas

### Integration Tests
- ✅ Auth flow (signup/login)
- ✅ Event CRUD operations
- ✅ Swap request creation
- ✅ Swap acceptance (atomic transaction)
- ✅ Swap rejection (slot restoration)
- ✅ Concurrency protection (SWAP_PENDING locks)

Run tests:
```bash
cd backend
npm test

# With coverage
npm run test:cov

# Watch mode
npm test -- --watch
```

## 🌾 Seeding Demo Data

The seed script creates:
- **3 Users**: Alice, Bob, Charlie
- **6 Events**: Mix of BUSY, SWAPPABLE, and SWAP_PENDING
- **1 Pending Swap Request**: Between Alice and Bob

Demo credentials:
```
Alice:   alice@example.com / Alice123!
Bob:     bob@example.com / Bob123!
Charlie: charlie@example.com / Charlie123!
```

Reseed the database:
```bash
cd backend
npm run seed

# Or via prisma
npx prisma migrate reset
```

## 🐛 Common Issues & Solutions

### Port Already in Use
```bash
# Find process on port
lsof -i :4000
lsof -i :5173

# Kill process
kill -9 <PID>
```

### Database Connection Error
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Reset database
cd backend
npx prisma migrate reset --force
```

### VITE_API_BASE_URL not working
- Check `.env.local` in frontend directory
- Ensure backend is running on port 4000
- Clear browser cache and reload

### Tests Failing
```bash
cd backend

# Clear node_modules and reinstall
rm -rf node_modules
npm install

# Reset test database
npm run test:reset

# Run with verbose output
npm test -- --verbose
```

### CORS Issues
- Check backend `server.ts` CORS configuration
- Ensure frontend URL matches `cors` origin setting
- Verify API requests use correct base URL

## 🛠️ Development Commands

### Backend
```bash
npm run dev           # Start dev server with hot reload
npm run build         # Compile TypeScript
npm test              # Run tests
npm run seed          # Seed database
npm run lint          # Lint code
npm run format        # Format code with Prettier
npx prisma migrate dev  # Create new migration
```

### Frontend
```bash
npm run dev           # Start Vite dev server
npm run build         # Build for production
npm run lint          # Lint code
npm run format        # Format code with Prettier
```

### Docker
```bash
make docker-up        # Start all services
make docker-down      # Stop all services
make docker-build     # Rebuild images
```

## 📚 API Examples

### 1. Signup
```bash
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice",
    "email": "alice@example.com",
    "password": "Alice123!"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "Alice123!"
  }'
```

### 3. Create Event
```bash
curl -X POST http://localhost:4000/api/events \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Team Meeting",
    "startTime": "2025-11-15T10:00:00Z",
    "endTime": "2025-11-15T11:00:00Z"
  }'
```

### 4. Request Swap
```bash
curl -X POST http://localhost:4000/api/swap-request \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "mySlotId": "event-123",
    "theirSlotId": "event-456"
  }'
```

### 5. Accept/Reject Swap
```bash
# Accept
curl -X POST http://localhost:4000/api/swap-response/swap-id \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{ "accept": true }'

# Reject
curl -X POST http://localhost:4000/api/swap-response/swap-id \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{ "accept": false }'
```

## 📬 Postman Collection

Import `postman/SlotSwapper.postman_collection.json` in Postman:
1. Open Postman
2. Click "Import"
3. Select the JSON file
4. Set environment variables:
   - `BASE_URL`: http://localhost:4000
   - `TOKEN`: Your JWT token from login

## 🎯 Next Steps

1. **Start the project**:
   ```bash
   make docker-up
   ```

2. **Open in browser**:
   - Frontend: http://localhost:5173
   - Login with: alice@example.com / Alice123!

3. **Test the swap flow**:
   - Create an event in dashboard
   - Mark as SWAPPABLE
   - Logout, login as Bob
   - Go to Marketplace
   - Request swap
   - Logout, login as Alice
   - Accept/Reject request
   - Verify swap completed

4. **Run tests**:
   ```bash
   make test
   ```

## 📞 Support

- Check **Troubleshooting** section above
- Review test files for usage examples
- See README.md for detailed API documentation
- Check backend logs: `docker logs slotswapper-backend`

---

**Happy swapping! 🎉**