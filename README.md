# EventPass — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **Django REST Framework**, **PostgreSQL / SQLite**, **React**, **TypeScript**, **Vite**, and **Tailwind CSS**, developed using **Test-Driven Development (TDD)** and feature-branch Git workflows.

## Key Features

- **Authentication & Role-Based Access Control (RBAC)**:
  - Registration with email uniqueness validation and secure password hashing.
  - JWT access & refresh token authentication (`djangorestframework-simplejwt`) with token rotation and blacklisting on logout.
  - Separate `USER` and `ADMIN` roles.
- **Event Discovery & Search**:
  - Browse upcoming active events with pagination.
  - Multi-filter search by event name, venue, category (`Concert`, `Conference`, `Sports`, `Theatre`, `Other`), date range, price range, and sorting.
- **Transactional Ticket Booking & Cancellation**:
  - Atomic booking transactions with row-level locking (`select_for_update`) to prevent overselling under concurrent requests.
  - Preserves `ticket_price_at_booking` independently of future event price updates.
  - Owner-only booking cancellation before event start time with exact seat restoration.
- **Admin Dashboard & Management**:
  - System overview metrics (users, events, upcoming events, bookings, confirmed/cancelled counts, sold-out events).
  - Full event CRUD, safe soft-deletion when bookings exist, and seat capacity top-ups (`add-seats`).
  - Admin booking inspection filtered by booking ID, status, or event.

## Project Structure

```text
event-ticket-booking-system/
├── backend/          # Django + DRF + JWT + pytest
├── frontend/         # React + TypeScript + Vite + Tailwind CSS + Vitest
├── docs/             # API documentation, DB schema, and test report
├── prompts/          # AI chat history exports
└── screenshots/      # Application screenshots
```

## Local Setup Instructions

### 1. Backend Setup

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
pip install -r requirements/development.txt
```

Copy `backend/.env.example` to `backend/.env` and configure your database:

- **SQLite (local quickstart)**:
  ```env
  DB_ENGINE=sqlite
  DB_NAME=db.sqlite3
  ```
- **PostgreSQL (recommended for production)**:
  ```env
  DB_ENGINE=postgresql
  DB_NAME=event_booking_db
  DB_USER=postgres
  DB_PASSWORD=your_postgres_password
  DB_HOST=127.0.0.1
  DB_PORT=5432
  ```

Run migrations, create an admin user, and start the backend server:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

## Environment Variables

| File | Variable | Description | Default |
| :--- | :--- | :--- | :--- |
| `backend/.env` | `SECRET_KEY` | Django cryptographic secret key | `change-me` |
| `backend/.env` | `DEBUG` | Enable debug mode | `True` |
| `backend/.env` | `DB_ENGINE` | `sqlite` or `postgresql` | `postgresql` |
| `backend/.env` | `DB_NAME` | Database name or SQLite filename | `event_booking_db` |
| `backend/.env` | `DB_USER` | PostgreSQL username | `postgres` |
| `backend/.env` | `DB_PASSWORD` | PostgreSQL password | `postgres` |
| `backend/.env` | `DB_HOST` | PostgreSQL host | `127.0.0.1` |
| `backend/.env` | `DB_PORT` | PostgreSQL port | `5432` |
| `backend/.env` | `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins | `http://localhost:5173` |
| `frontend/.env` | `VITE_API_BASE_URL` | Backend API base URL | `http://127.0.0.1:8000/api` |

## Documentation & Reports

- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Test Report](docs/TEST_REPORT.md)

## Screenshots

Place screenshots of the running application (Login, Event Listing, Event Details, My Bookings, and Admin Dashboard) in the `screenshots/` directory and embed them here:

- `screenshots/login.png` — User Login & Registration
- `screenshots/events.png` — Event Browsing & Filters
- `screenshots/booking.png` — Ticket Booking & Confirmation
- `screenshots/my-bookings.png` — Booking History & Cancellation
- `screenshots/admin-dashboard.png` — Admin Overview & Event Management

## My AI Usage

- **AI Tools Used**: Gemini (Antigravity coding assistant).
- **How AI Was Used**:
  - Scaffolded the modular Django backend (`accounts`, `events`, `bookings`, `common`) and React + TypeScript + Tailwind frontend architecture.
  - Assisted in writing TDD Red-Green-Refactor test suites for authentication, event search, transactional booking concurrency, and end-to-end API journeys.
  - Generated structured documentation (`API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, `TEST_REPORT.md`) and clean commit history with `Co-authored-by` trailers.
- **Reflection**: Using AI alongside strict TDD and feature-branch discipline accelerated boilerplate setup and edge-case test coverage (such as concurrent seat-locking and historical booking price preservation) while keeping business logic modular and verified against real test runs.
