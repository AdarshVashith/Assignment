.PHONY: help dev test build clean seed docker-up docker-down lint format

help:
	@echo "SlotSwapper - Available Commands:"
	@echo ""
	@echo "Development:"
	@echo "  make dev              - Start both backend and frontend in dev mode"
	@echo "  make dev-backend      - Start backend only"
	@echo "  make dev-frontend     - Start frontend only"
	@echo ""
	@echo "Database:"
	@echo "  make seed             - Seed the database with demo data"
	@echo "  make migrate          - Run Prisma migrations"
	@echo ""
	@echo "Testing:"
	@echo "  make test             - Run all tests"
	@echo "  make test-backend     - Run backend tests"
	@echo "  make test-frontend    - Run frontend tests"
	@echo ""
	@echo "Building:"
	@echo "  make build            - Build both backend and frontend"
	@echo "  make build-backend    - Build backend only"
	@echo "  make build-frontend   - Build frontend only"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up        - Start full stack with Docker Compose"
	@echo "  make docker-down      - Stop Docker Compose"
	@echo "  make docker-build     - Build Docker images"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint             - Run ESLint"
	@echo "  make format           - Format code with Prettier"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean            - Remove node_modules and build artifacts"

dev:
	@echo "Starting SlotSwapper in development mode..."
	@concurrently "make dev-backend" "make dev-frontend"

dev-backend:
	cd backend && npm run dev

dev-frontend:
	cd frontend && npm run dev

test:
	cd backend && npm test

test-backend:
	cd backend && npm test

test-frontend:
	cd frontend && npm test

build: build-backend build-frontend
	@echo "✓ Build complete"

build-backend:
	cd backend && npm run build

build-frontend:
	cd frontend && npm run build

seed:
	cd backend && npm run seed

migrate:
	cd backend && npx prisma migrate dev

docker-up:
	docker-compose up --build

docker-down:
	docker-compose down

docker-build:
	docker-compose build

lint:
	cd backend && npm run lint
	cd frontend && npm run lint

format:
	cd backend && npm run format
	cd frontend && npm run format

clean:
	rm -rf backend/node_modules backend/dist backend/.next
	rm -rf frontend/node_modules frontend/dist
	rm -rf .env