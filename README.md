# Sweety — Blood Glucose Tracker

A web application for people with diabetes to record up to four blood glucose readings per day and view daily and monthly reports.

## Tech Stack

- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Frontend:** React (Vite)

## Prerequisites

- Node.js v18+
- PostgreSQL 14+

## Installation

### 1. Clone the repository

```bash
git clone <repo-url>
cd sweety-blood-glucose-tracker
```

### 2. Database Setup

Create a PostgreSQL database:

```bash
psql -U postgres
CREATE DATABASE sweety_db;
\q
```

Run the schema migration:

```bash
psql -U postgres -d sweety_db -f backend/migrations/schema.sql
```

### 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials and JWT secret
```

### 4. Frontend Setup

```bash
cd frontend
npm install
```

## Running the Application

### Start the backend server

```bash
cd backend
npm run dev      # development (with nodemon)
# or
npm start        # production
```

The API will be available at `http://localhost:5000`.

### Start the frontend

```bash
cd frontend
npm run dev
```

The app will be available at `http://localhost:3000`.

## Running Tests

```bash
cd backend
npm test
```

Tests cover:
- Auth: registration, login, duplicate email, validation
- Readings: CRUD, slot uniqueness, 4-per-day limit, future date rejection, glucose range validation

## Seed Script

To populate the database with a demo user and sample readings:

```bash
cd backend
npm run seed
```

Demo credentials:
- **Email:** demo@sweety.com
- **Password:** password123

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user (auth required) |

### Readings
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/readings | List readings (supports ?page=1&limit=20) |
| POST | /api/readings | Create a reading |
| PUT | /api/readings/:id | Update a reading |
| DELETE | /api/readings/:id | Delete a reading |

### Reports
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/reports/daily?date=YYYY-MM-DD | Daily report |
| GET | /api/reports/month-to-date?date=YYYY-MM-DD | Month-to-date report |
| GET | /api/reports/monthly?date=YYYY-MM-DD | Previous calendar month report |

## Notes and Assumptions

### Assumptions
- Glucose values must be whole numbers between 40–600 mg/dL (clinically reasonable range).
- "Date cannot be in the future" means no dates after today (server time).
- The monthly report uses the full previous calendar month relative to the selected date.
- Month-to-date runs from the 1st of the selected date's month through that date.
- Users are fully isolated — no cross-user data access is possible.

### What I Would Improve With More Time
- Add a line chart (Recharts) for glucose trends over the month.
- Docker Compose setup for easier local development.
- React Testing Library tests for the reading form.
- Redis caching for report results.
- Password reset flow via email.
- More granular glucose status indicators (normal, pre-diabetic, diabetic ranges).
- Export readings to CSV/PDF.
