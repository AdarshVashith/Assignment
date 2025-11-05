# 🚀 SlotSwapper - Getting Started in 5 Minutes

## What You Have

A **complete, production-ready full-stack application** for peer-to-peer time-slot swapping with:

✅ **Backend**: Express + TypeScript + PostgreSQL + Prisma + Zod + JWT  
✅ **Frontend**: React + TypeScript + Vite + Tailwind + React Router  
✅ **Tests**: 34+ comprehensive tests with Jest & Supertest  
✅ **DevOps**: Docker + Docker Compose + Makefile  
✅ **Documentation**: 900+ lines of guides & API docs  

---

## ⚡ Quick Start (Choose One)

### Option A: Docker (Recommended - 1 Command)

```bash
# From project root
cd /Users/adarshvashistha/Desktop/Assignment

# Start everything
make docker-up

# Wait ~30 seconds for services to start
# Then open: http://localhost:5173
```

✅ **What happens:**
- PostgreSQL starts
- Backend migrations run
- Demo data is seeded
- Backend API starts on port 4000
- Frontend dev server starts on port 5173

### Option B: Manual Setup (5 Minutes)

**Terminal 1 - Backend:**
```bash
cd backend
npm install
cp ../.env.example .env
npx prisma migrate dev
npm run seed
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## 📝 Demo Login Credentials

After startup, login with any of these:

| User | Email | Password |
|------|-------|----------|
| Alice | alice@example.com | Alice123! |
| Bob | bob@example.com | Bob123! |
| Charlie | charlie@example.com | Charlie123! |

---

## 🎯 Quick Demo (2 Minutes)

### Test the Swap Flow

1. **Open browser** → http://localhost:5173
2. **Login as Alice** (alice@example.com / Alice123!)
3. **Go to Dashboard** → Create an event
   - Title: "Dentist Appointment"
   - Start: Tomorrow, 2:00 PM
   - End: Tomorrow, 2:30 PM
   - Click "Create Event"
4. **Mark as SWAPPABLE** → Click event → "Make Swappable"
5. **Logout** → Login as Bob (bob@example.com / Bob123!)
6. **Go to Marketplace** → See Alice's slot
7. **Click "Request Swap"** → Select one of your slots → Submit
8. **Logout** → Login as Alice
9. **Go to Requests** → Accept/Reject the swap
10. **Verify** → Both events swap owners and become BUSY

---

## 📂 Important Files

### Documentation (Read These First!)

| File | Purpose |
|------|---------|
| `README.md` | Complete API & feature documentation |
| `SETUP.md` | Detailed setup & troubleshooting |
| `PROJECT_SUMMARY.md` | Feature checklist & architecture |

### Backend Key Files

| File | Purpose |
|------|---------|
| `backend/src/modules/swaps.controller.ts` | **Core swap logic with atomic transactions** |
| `backend/prisma/schema.prisma` | Database schema |
| `backend/src/tests/swaps.test.ts` | Swap flow tests |

### Frontend Key Files

| File | Purpose |
|------|---------|
| `frontend/src/pages/DashboardPage.tsx` | Event management |
| `frontend/src/pages/MarketplacePage.tsx` | Browse slots to swap |
| `frontend/src/components/RequestsPanel.tsx` | View swap requests |

---

## 🧪 Run Tests

```bash
# All tests
make test

# Backend only
cd backend && npm test

# With coverage
cd backend && npm run test:cov
```

Expected result: **All 34+ tests pass** ✅

---

## 🔗 API Endpoints

### Auth
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login & get JWT
- `GET /api/auth/me` - Get current user

### Events
- `GET /api/events` - List my events
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Swaps
- `GET /api/swappable-slots` - Browse others' slots
- `POST /api/swap-request` - Request a swap
- `POST /api/swap-response/:id` - Accept/reject swap
- `GET /api/swap-requests` - My swap requests

### Other
- `GET /health` - Health check

---

## 📊 Architecture

```
User (Browser)
    ↓ HTTP/WebSocket
React Frontend (Vite) ← TanStack Query → Express Backend (Node.js)
    ↓                                              ↓
Tailwind CSS                                  Prisma ORM
Zustand Store                              PostgreSQL DB
                                          JWT Authentication
                                          Bcrypt Hashing
```

---

## 🛠️ Useful Commands

```bash
# Development
make dev                 # Start both frontend & backend
make dev-backend         # Start backend only
make dev-frontend        # Start frontend only

# Database
make seed               # Seed demo data
make migrate            # Run migrations

# Testing
make test               # Run all tests
make test-backend       # Run backend tests

# Building
make build              # Build for production
make build-backend      # Build backend only
make build-frontend     # Build frontend only

# Docker
make docker-up          # Start all services
make docker-down        # Stop all services

# Code Quality
make lint               # Run ESLint
make format             # Format with Prettier
```

---

## ❓ Common Issues

### Port Already in Use
```bash
# Find process
lsof -i :4000   # for backend
lsof -i :5173   # for frontend

# Kill it
kill -9 <PID>
```

### Database Connection Error
```bash
# Check if database is running
docker ps | grep postgres

# Reset database
cd backend && npx prisma migrate reset
```

### Tests Failing
```bash
cd backend
npm install
npm run test:reset
npm test
```

### Frontend can't reach backend
- Check `VITE_API_BASE_URL` is set to `http://localhost:4000/api`
- Ensure backend is running: `curl http://localhost:4000/health`

See **SETUP.md** for more troubleshooting.

---

## 📈 Project Statistics

- **Total Files**: 53
- **Lines of Code**: ~5,180
- **Tests**: 34+ integration tests
- **Documentation**: 900+ lines
- **API Endpoints**: 14
- **Database Models**: 3
- **Backend Modules**: 6
- **Frontend Components**: 11
- **Frontend Pages**: 5

---

## ✅ Verification Checklist

Before considering complete, verify:

- [ ] Docker starts successfully with `make docker-up`
- [ ] Frontend opens at http://localhost:5173
- [ ] Login works with demo credentials
- [ ] Can create events
- [ ] Can mark events as SWAPPABLE
- [ ] Marketplace shows other users' slots
- [ ] Can request swaps
- [ ] Can accept/reject swaps
- [ ] Swapped events show new owner
- [ ] Tests pass with `make test`

---

## 📚 Next Reading

1. **README.md** - Full documentation & API reference
2. **SETUP.md** - Detailed setup & troubleshooting
3. **PROJECT_SUMMARY.md** - Complete feature checklist

---

## 🎁 What's Included

✅ Full TypeScript codebase (backend & frontend)  
✅ Atomic swap transactions (data integrity)  
✅ JWT authentication (security)  
✅ Bcrypt password hashing (security)  
✅ Zod input validation (reliability)  
✅ 34+ integration tests (quality)  
✅ Docker containerization (deployment)  
✅ Database seeding (demo data)  
✅ Postman collection (API testing)  
✅ ESLint & Prettier (code quality)  
✅ Comprehensive documentation (developer experience)  
✅ Makefile with common commands (convenience)  

---

## 🚀 Ready to Start?

```bash
# One command to start everything
cd /Users/adarshvashistha/Desktop/Assignment
make docker-up

# Then open: http://localhost:5173
# Login: alice@example.com / Alice123!
```

**That's it! You're ready to go! 🎉**

For detailed information, see README.md and SETUP.md.

---

*Built with ❤️ | Production-Ready | Full-Stack TypeScript*