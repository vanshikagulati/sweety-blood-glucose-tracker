# 🍬 Sweety – Blood Glucose Tracker

> **A little care, one reading at a time.**

Sweety is a full-stack blood glucose tracking web application designed to help users record, monitor, and understand their daily blood glucose levels.

The application allows users to manage glucose readings across four daily meal slots, visualize glucose trends, and access daily and monthly health summaries through a clean and intuitive dashboard.

---

## ✨ Features

### 🔐 Authentication
- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected application routes
- Persistent user sessions

### 📊 Blood Glucose Tracking
- Record daily blood glucose readings
- Four dedicated daily reading slots:
  - Morning Fasting
  - After Breakfast
  - After Lunch
  - After Dinner
- Add, edit, view, and delete readings
- Input validation and duplicate-slot prevention
- User-specific reading management

### 📈 Dashboard & Analytics
- Daily glucose summaries
- Highest and lowest glucose readings
- Average glucose calculations
- Daily glucose trend visualization
- Monthly reading statistics

### 📅 Reports
- Daily health reports
- Month-to-date reports
- Previous calendar month reports
- Reading statistics and daily data series

### 🎨 User Interface
- Modern dashboard design
- Responsive layout
- Interactive charts
- Reusable React components
- Clean navigation and user-friendly interface

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Authentication | JWT, bcryptjs |
| Security | Helmet, CORS |
| Database | PostgreSQL |
| ORM | Prisma |
| Testing | Vitest, Supertest |
| UI Testing | React Testing Library |

---

## 📁 Project Structure

```text
sweety/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── tests/
│   │   └── utils/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

---

## ⚙️ Getting Started

Follow these instructions to run Sweety locally.

### Prerequisites

Make sure you have installed:

- Node.js v20 or later
- npm v10 or later
- PostgreSQL v15 or later
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/vanshikagulati/sweety-blood-glucose-tracker.git
```

Navigate into the project:

```bash
cd sweety-blood-glucose-tracker
```

### 2. Install Dependencies

Install root dependencies:

```bash
npm install
```

Install frontend and backend dependencies:

```bash
npm run install:all
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory using `server/.env.example` as a reference.

Example configuration:

```env
PORT=5000
NODE_ENV=development

DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/sweety?schema=public"

JWT_SECRET="replace_with_a_long_random_secret"
JWT_EXPIRES_IN="7d"

CLIENT_URL="http://localhost:5173"
```

Replace `YOUR_PASSWORD` with your PostgreSQL password.

If the frontend needs a direct backend URL, configure `client/.env`:

```env
VITE_API_URL="http://localhost:5000/api"
```

### 4. Create the Database

Open PostgreSQL and create a database named:

```sql
CREATE DATABASE sweety;
```

### 5. Generate Prisma Client

From the project root:

```bash
npm run prisma:generate
```

### 6. Run Database Migrations

```bash
npm run prisma:migrate
```

For applying existing migrations:

```bash
npm --prefix server run prisma:migrate:deploy
```

### 7. Seed Demo Data

```bash
npm run prisma:seed
```

The seed script creates a demo account and sample glucose readings.

**Demo Account**

| Field | Value |
|---|---|
| Name | Sweety Demo |
| Email | demo@sweety.app |
| Password | Sweety@123 |

---

## 🚀 Running the Application

Start both frontend and backend together:

```bash
npm run dev
```

The application will be available at:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |

### Run Services Individually

**Frontend:**

```bash
npm run dev:client
```

**Backend:**

```bash
npm run dev:server
```

---

## 🧪 Testing

Sweety includes automated frontend and backend tests.

Run all tests:

```bash
npm test
```

Run backend tests:

```bash
npm run test:server
```

Run frontend tests:

```bash
npm run test:client
```

### Production Build

Build the frontend:

```bash
npm run build
```

---

## 🔗 API Documentation

All API routes are prefixed with `/api`.

### Authentication Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get authenticated user |

### Blood Glucose Reading Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/readings` | Create a reading |
| GET | `/api/readings` | Get readings |
| GET | `/api/readings/:id` | Get a specific reading |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |

### Reports Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily` | Daily report |
| GET | `/api/reports/month-to-date` | Current month report |
| GET | `/api/reports/monthly` | Previous month report |

---

## 📋 Application Validation Rules

- Glucose values must be whole numbers.
- Minimum accepted value: 40 mg/dL.
- Maximum accepted value: 600 mg/dL.
- Maximum one reading per daily slot.
- Maximum four readings per day.
- Future reading dates are not allowed.
- Users can only access their own readings.

### Supported Reading Slots

| Slot | Description |
|---|---|
| MORNING_FASTING | Morning fasting |
| AFTER_BREAKFAST | After breakfast |
| AFTER_LUNCH | After lunch |
| AFTER_DINNER | After dinner |

---

## 🔮 Future Improvements

- Export glucose reports as PDF and CSV.
- Add mmol/L unit conversion.
- Medication and insulin tracking.
- Carbohydrate intake tracking.
- Personalized glucose target ranges.
- Email and push notifications.
- Additional health analytics.

---

## 🔒 Security & Privacy

- Passwords are hashed using bcrypt.
- Authentication uses JWT.
- Protected routes restrict unauthorized access.
- User-specific data ownership is enforced.
- Helmet and CORS are used for backend security configuration.
- Environment variables are used for sensitive configuration.

Never commit actual `.env` files, database credentials, or production secrets to GitHub.

---

## 👩‍💻 Author

**Vanshika**

GitHub: [@vanshikagulati](https://github.com/vanshikagulati)

Project: [Sweety – Blood Glucose Tracker](https://github.com/vanshikagulati/sweety-blood-glucose-tracker)

---

## ❤️ About Sweety

Sweety is built around one simple idea:

**Taking care of your health starts with understanding it.**

A little care, one reading at a time.

---

*Note: Sweety is a health-tracking application and is not intended to replace professional medical advice, diagnosis, or treatment.*
