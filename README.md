# Sweety — Blood Glucose Tracker

> **A little care, one reading at a time.**

Sweety is a full-stack healthcare SaaS web application for tracking daily blood glucose readings across meal slots, viewing daily/month-to-date/previous-month clinical summaries, and visualizing glucose trends.

---

## Tech Stack

- **Frontend:** React.js, Vite, JavaScript, Tailwind CSS, React Router, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express.js, JWT Authentication (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Morgan
- **Database:** PostgreSQL with Prisma ORM
- **Testing:** Vitest, Supertest, React Testing Library, jsdom

---

## Project Structure

```text
sweety/
├── client/                     # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/         # SweetyLogo, Sidebar, ReadingForm, Charts, Modals, SummaryCards
│   │   ├── context/            # AuthContext (JWT session & user state)
│   │   ├── pages/              # Login, Register, Dashboard, Reports, Profile
│   │   ├── services/           # Axios client & API modules
│   │   ├── tests/              # React Testing Library unit & integration tests
│   │   └── utils/              # Slot metadata, date helpers, client-side validation
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                     # Node.js + Express + Prisma backend
│   ├── prisma/
│   │   ├── migrations/         # PostgreSQL SQL migrations
│   │   ├── schema.prisma       # User & Reading models + ReadingSlot enum
│   │   └── seed.js             # Demo account + realistic multi-month seed data
│   ├── src/
│   │   ├── config/             # Environment & Prisma client singleton
│   │   ├── controllers/        # authController, readingController, reportController
│   │   ├── middleware/         # JWT authMiddleware & centralized errorHandler
│   │   ├── routes/             # /api/auth, /api/readings, /api/reports
│   │   ├── utils/              # Validation, date utilities, stats calculator
│   │   ├── app.js              # Express app (exported for Supertest)
│   │   └── server.js           # HTTP entry point
│   ├── tests/                  # Vitest + Supertest API integration tests
│   ├── .env.example
│   └── package.json
├── .env.example                # Root environment reference
├── .gitignore
├── package.json                # Root convenience scripts
└── README.md
```

---

## Prerequisites

- **Node.js** v20+ (LTS) and **npm** v10+
- **PostgreSQL** v15+ (local installation)

---

## Installation & Setup

### 1. Install Dependencies

From the project root (`c:\sweety`):

```bash
npm install
npm run install:all
```

*(Or install manually in each folder: `cd server && npm install`, `cd client && npm install`.)*

### 2. Configure PostgreSQL

1. Install PostgreSQL locally (e.g., via official PostgreSQL installer, `winget install PostgreSQL.PostgreSQL.17`, or Docker).
2. Ensure the PostgreSQL service is running on port `5432`.
3. Create the database:

```sql
CREATE DATABASE sweety;
```

### 3. Configure Environment Variables

Copy `.env.example` to `server/.env` (a default `server/.env` is pre-created for local development):

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sweety?schema=public"
JWT_SECRET="sweety_dev_super_secret_change_me_in_production_2026"
JWT_EXPIRES_IN="7d"
CLIENT_URL="http://localhost:5173"
```

Update the PostgreSQL username, password, host, or port in `DATABASE_URL` to match your local PostgreSQL credentials.

If your frontend runs against a non-proxied API URL, create `client/.env`:

```env
VITE_API_URL="http://localhost:5000/api"
```

*(By default, Vite proxies `/api` to `http://localhost:5000` in development.)*

### 4. Generate Prisma Client & Run Migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

*(For applying existing migrations non-interactively: `npm --prefix server run prisma:migrate:deploy`.)*

### 5. Seed the Database

```bash
npm run prisma:seed
```

This creates the demo user and realistic readings across the previous calendar month and current month:

- **Name:** `Sweety Demo`
- **Email:** `demo@sweety.app`
- **Password:** `Sweety@123`

---

## Running the Application Locally

### Option A: Run Both Backend & Frontend Together

```bash
npm run dev
```

- **Backend API:** `http://localhost:5000`
- **Frontend App:** `http://localhost:5173`

### Option B: Run Individually

**Backend:**

```bash
npm run dev:server
```

**Frontend:**

```bash
npm run dev:client
```

### Production Build (Frontend)

```bash
npm run build
```

---

## Running Automated Tests

Run all backend and frontend tests:

```bash
npm test
```

Run individually:

```bash
npm run test:server
npm run test:client
```

---

## API Documentation

All protected endpoints require header:

```text
Authorization: Bearer <jwt_token>
```

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password`) with `bcryptjs` hash and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`) and return JWT |
| `POST` | `/api/auth/logout` | Public/Auth | Sign out / clear session |
| `GET` | `/api/auth/me` | Protected | Return current authenticated user profile |

### Readings (`/api/readings`)

All endpoints enforce user ownership (`userId` isolation).

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/readings` | Protected | Add a reading (`value`, `slot`, `readingDate`, optional `notes`) |
| `GET` | `/api/readings` | Protected | List user readings (optional `date`, `startDate`, `endDate`, `slot`) |
| `GET` | `/api/readings/:id` | Protected | Fetch single reading by ID (403 if owned by another user) |
| `PUT` | `/api/readings/:id` | Protected | Update reading with full validation and slot/limit checks |
| `DELETE` | `/api/readings/:id` | Protected | Delete reading owned by user |

**Allowed Slots:**
- `MORNING_FASTING` — Morning (fasting)
- `AFTER_BREAKFAST` — After breakfast
- `AFTER_LUNCH` — After lunch
- `AFTER_DINNER` — After dinner

**Validation Rules:**
- Glucose value required, whole number only, minimum `40` mg/dl, maximum `600` mg/dl.
- Maximum 1 reading per slot per day and 4 readings per day.
- Future dates (`readingDate > today`) are rejected.

### Reports (`/api/reports`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/reports/daily?date=YYYY-MM-DD` | Protected | Highest, lowest, 1-decimal average, count, and slot readings for date |
| `GET` | `/api/reports/month-to-date?date=YYYY-MM-DD` | Protected | Stats and daily series from 1st of month through selected date |
| `GET` | `/api/reports/monthly?date=YYYY-MM-DD` | Protected | Stats and daily series for entire previous calendar month (or `?month=YYYY-MM`) |

---

## Project Assumptions

1. **Units:** Blood glucose values are recorded and validated in `mg/dl` (whole integers between `40` and `600`).
2. **Calendar Dates:** Readings are stored by calendar date (`DATE` column in PostgreSQL) without time-of-day shifts, ensuring consistent behavior across timezones.
3. **JWT Transport:** JWT tokens are issued on login/register and sent via `Authorization: Bearer <token>` headers, stored in browser `localStorage` for SPA persistence.
4. **Target Range Visuals:** The chart target band highlights `70–140 mg/dl` as a general reference zone; individual clinical targets may vary by patient care plan.

---

## Future Improvements

- CSV / PDF clinician export for monthly glucose logs.
- Optional `mmol/L` unit toggle with automatic conversion.
- Medication, insulin dosage, and carbohydrate intake tags per meal slot.
- Customizable personal target glucose thresholds and A1C estimation.
- Email reminders or Web Push notifications for missed daily meal slots.
