# 💸 FinTrack — Personal Finance Tracker

A full-stack microservices-based personal finance tracker built with **Spring Boot**, **Spring Cloud**, **React**, and **Docker**.

---

## 📐 Architecture Overview

```
┌────────────────────────────────────────────────────────────────┐
│                        Docker Network                          │
│                                                                │
│  ┌──────────┐    ┌──────────────────────────────────────────┐  │
│  │ Frontend │    │            API Gateway :8080             │  │
│  │  React   │───▶│  JWT Validation · Route · CORS Filter   │  │
│  │  :3000   │    └───────────┬─────────────────────────────┘  │
│  └──────────┘                │ Load-balanced (Ribbon)          │
│                              │                                  │
│         ┌────────────────────┼────────────────────┐            │
│         ▼                    ▼                    ▼            │
│  ┌─────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │Auth Service │  │  User Service    │  │Transaction Svc   │  │
│  │   :8081     │  │     :8082        │  │     :8083        │  │
│  │ Register    │  │ Profile CRUD     │  │ Income/Expense   │  │
│  │ Login/JWT   │  │ Admin: all users │  │ Summary/Reports  │  │
│  │ AOP Logging │  │ AOP Audit        │  │ AOP Audit        │  │
│  └──────┬──────┘  └────────┬─────────┘  └────────┬─────────┘  │
│         │                  │                      │            │
│         ▼                  ▼             ┌────────┘            │
│  ┌─────────────┐  ┌──────────────────┐  ▼                     │
│  │  auth_db    │  │    user_db       │  ┌──────────────────┐  │
│  │ PostgreSQL  │  │  PostgreSQL      │  │  Budget Service  │  │
│  └─────────────┘  └──────────────────┘  │     :8084        │  │
│                                         │ Budget Tracking  │  │
│  ┌──────────────────────────────────┐   │ Spent Alerts     │  │
│  │      Eureka Server :8761         │   │ AOP Validation   │  │
│  │   Service Discovery & Registry   │   └────────┬─────────┘  │
│  └──────────────────────────────────┘            │            │
│                                          ┌────────┘            │
│  ┌──────────────────────────────────┐    ▼                     │
│  │         Redis :6379              │  ┌──────────────────┐   │
│  │   Session / Token Caching        │  │   budget_db      │   │
│  └──────────────────────────────────┘  │   PostgreSQL     │   │
│                                        └──────────────────┘   │
└────────────────────────────────────────────────────────────────┘
```

---

## 🧩 Microservices & Modules

| Service            | Port | Description                                              |
|--------------------|------|----------------------------------------------------------|
| **Eureka Server**  | 8761 | Spring Cloud Service Discovery                           |
| **API Gateway**    | 8080 | Spring Cloud Gateway — JWT auth filter, routing          |
| **Auth Service**   | 8081 | Registration, login, JWT issuance & validation           |
| **User Service**   | 8082 | User profile CRUD, Admin user management                 |
| **Transaction Svc**| 8083 | Income/Expense/Transfer CRUD, summary reports            |
| **Budget Service** | 8084 | Budget creation, spend tracking, over-budget alerts      |
| **Frontend**       | 3000 | React SPA — Dashboard, Transactions, Budgets, Admin      |

---

## 🔑 Functional Modules (4 required)

1. **Authentication & Authorization** — Registration, login, JWT tokens, role-based access (ADMIN / USER / PREMIUM_USER)
2. **Transaction Management** — Add/edit/delete income & expenses, filter by type/category, financial summary
3. **Budget Management** — Create category budgets, track spending, status alerts (ACTIVE / EXCEEDED)
4. **User Profile Management** — Personal settings (currency, timezone, notifications), Admin panel with full oversight

---

## 🔒 Security & Roles

| Role           | Permissions                                          |
|----------------|------------------------------------------------------|
| `ADMIN`        | View all users, all transactions, all budgets; delete any user |
| `USER`         | Manage own transactions and budgets, edit own profile |
| `PREMIUM_USER` | Same as USER (extendable with premium features)      |

Flow:
1. User registers/logs in → Auth Service returns a **signed JWT**
2. All subsequent requests pass `Authorization: Bearer <token>` header
3. **API Gateway** validates JWT via `AuthenticationFilter` before forwarding
4. Downstream services receive `X-User-Id` and `X-User-Role` headers injected by gateway
5. Controllers enforce role checks (e.g., Admin-only endpoints return `403` for others)

---

## 🎯 AOP — Aspect-Oriented Programming

Every service uses AOP for cross-cutting concerns:

| Service             | Aspect Class              | Advice Types Used                         |
|---------------------|---------------------------|-------------------------------------------|
| Auth Service        | `LoggingAspect`           | `@Before`, `@AfterReturning`, `@AfterThrowing`, `@Around` |
| Transaction Service | `TransactionAuditAspect`  | `@Around`, `@AfterReturning`, `@AfterThrowing` |
| Budget Service      | `BudgetValidationAspect`  | `@Around`, `@AfterReturning`, `@Before`   |
| User Service        | `UserAuditAspect`         | `@Around`, `@AfterReturning`, `@Before`   |

Concerns handled: execution time logging, audit trails, error tracking, method entry/exit tracing.

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose installed
- Ports 3000, 5432, 6379, 8080–8084, 8761 available

### 1 — Clone & Run

```bash
git clone <repo-url> finance-tracker
cd finance-tracker

# Make the DB init script executable
chmod +x init-db.sh

# Build & start all services
docker-compose up --build
```

### 2 — Access

| URL                              | Service              |
|----------------------------------|----------------------|
| http://localhost:3000            | Frontend (React App) |
| http://localhost:8761            | Eureka Dashboard     |
| http://localhost:8080/api/auth   | Auth API             |
| http://localhost:8080/api/users  | User API             |
| http://localhost:8080/api/transactions | Transaction API |
| http://localhost:8080/api/budgets| Budget API           |

---

## 📡 API Reference

### Auth Service (`/api/auth`)

| Method | Endpoint        | Auth | Body                                              | Description        |
|--------|-----------------|------|---------------------------------------------------|--------------------|
| POST   | `/register`     | ❌   | `{firstName, lastName, email, password, role}`   | Register new user  |
| POST   | `/login`        | ❌   | `{email, password}`                              | Login, returns JWT |
| GET    | `/validate`     | ❌   | `?token=<jwt>`                                   | Validate token     |

### Transaction Service (`/api/transactions`)

| Method | Endpoint        | Auth | Description                      |
|--------|-----------------|------|----------------------------------|
| POST   | `/`             | ✅   | Create transaction               |
| GET    | `/`             | ✅   | List (all for admin, own for user) |
| GET    | `/{id}`         | ✅   | Get by ID                        |
| PUT    | `/{id}`         | ✅   | Update transaction               |
| DELETE | `/{id}`         | ✅   | Delete transaction               |
| GET    | `/summary`      | ✅   | Income/expense summary + by-category breakdown |

### Budget Service (`/api/budgets`)

| Method | Endpoint          | Auth | Description              |
|--------|-------------------|------|--------------------------|
| POST   | `/`               | ✅   | Create budget            |
| GET    | `/`               | ✅   | List budgets             |
| GET    | `/{id}`           | ✅   | Get budget               |
| PATCH  | `/{id}/spent`     | ✅   | Update amount spent      |
| DELETE | `/{id}`           | ✅   | Delete budget            |

### User Service (`/api/users`)

| Method | Endpoint           | Auth  | Description            |
|--------|--------------------|-------|------------------------|
| POST   | `/profile`         | ✅    | Create profile         |
| GET    | `/profile`         | ✅    | Get own profile        |
| PUT    | `/profile`         | ✅    | Update own profile     |
| GET    | `/admin/all`       | ADMIN | List all profiles      |
| GET    | `/admin/{userId}`  | ADMIN | Get profile by userId  |
| DELETE | `/admin/{userId}`  | ADMIN | Delete user profile    |

---

## 🔧 Environment Variables

Each service supports these environment variables (defaults work for Docker Compose):

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/<service>_db
SPRING_DATASOURCE_USERNAME=fintrack
SPRING_DATASOURCE_PASSWORD=fintrack_secret
EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://eureka-server:8761/eureka/
JWT_SECRET=c2VjdXJlLWZpbmFuY2UtdHJhY2tlci1qd3Qtc2VjcmV0LWtleS0yMDI0
```

---

## 🗄️ Database Schema (auto-created via JPA DDL)

**auth_db.users** — id, email, password, firstName, lastName, role, enabled, createdAt

**user_db.user_profiles** — id, userId, firstName, lastName, email, phone, address, currency, timezone, role, notificationsEnabled

**transaction_db.transactions** — id, userId, amount, type, category, description, transactionDate, notes

**budget_db.budgets** — id, userId, name, category, limitAmount, spentAmount, startDate, endDate, status

---

## 🛠️ Development (without Docker)

Start each service individually after starting PostgreSQL:

```bash
# Start Postgres (Docker)
docker run -d --name fintrack-pg \
  -e POSTGRES_USER=fintrack -e POSTGRES_PASSWORD=fintrack_secret \
  -p 5432:5432 postgres:15-alpine

# Start Eureka
cd eureka-server && mvn spring-boot:run

# Start services (each in own terminal)
cd auth-service        && mvn spring-boot:run
cd user-service        && mvn spring-boot:run
cd transaction-service && mvn spring-boot:run
cd budget-service      && mvn spring-boot:run
cd api-gateway         && mvn spring-boot:run

# Start Frontend
cd frontend && npm install && npm run dev
```

---

## 📦 Tech Stack

| Layer          | Technology                                       |
|----------------|--------------------------------------------------|
| Backend        | Java 17, Spring Boot 3.2, Spring Security        |
| Microservices  | Spring Cloud 2023 (Gateway, Eureka/Netflix OSS)  |
| Auth           | JWT (jjwt 0.12), BCrypt                          |
| AOP            | Spring AOP (AspectJ)                             |
| Database       | PostgreSQL 15, Spring Data JPA, Hibernate        |
| Caching        | Redis 7                                          |
| Frontend       | React 18, React Router v6, Recharts, Tailwind CSS|
| Containerization| Docker, Docker Compose                          |
| Build          | Maven (backend), Vite (frontend)                 |

---

## 🧪 Sample Test Workflow

```bash
# 1. Register an admin
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Alice","lastName":"Admin","email":"admin@fintrack.io","password":"Admin1234","role":"ADMIN"}'

# 2. Login
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fintrack.io","password":"Admin1234"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")

# 3. Add a transaction
curl -X POST http://localhost:8080/api/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"amount":3500,"type":"INCOME","category":"SALARY","description":"Monthly salary","transactionDate":"2024-05-01"}'

# 4. Get summary
curl http://localhost:8080/api/transactions/summary \
  -H "Authorization: Bearer $TOKEN"
```
