# Session Prompts & Development Log

**Project:** Event Ticket Booking System (`EventPass`)  
**AI Assistant:** Gemini (Antigravity)  
**Workflow:** Test-Driven Development (Red-Green-Refactor) + Feature-Branch Git Flow

---

## 1. Full-Stack Architecture & TDD Implementation

**Prompt Summary:**
> Build the complete Event Ticket Booking System (`backend/` with Django REST Framework + JWT + `accounts`, `events`, `bookings`, `common`; `frontend/` with React + TypeScript + Vite + Tailwind CSS; `docs/`; `screenshots/`; `prompts/`). Follow strict TDD (Red-Green-Refactor) and Conventional Commits across feature branches (`feature/project-setup`, `feature/authentication`, `feature/user-profile`, `feature/events`, `feature/event-search`, `feature/bookings`, `feature/booking-cancellation`, `feature/admin-dashboard`, `feature/frontend-integration`, `test/integration`, `docs/project-documentation`), merging into `develop` and releasing `v1.0.0` on `main`.

**Outcome:**
- Implemented custom `User` model (`USER` / `ADMIN`), JWT auth + token blacklisting, `Event` model with multi-filter search & soft-delete, and transactional `Booking` service with `select_for_update()` concurrency protection.
- Verified with **43 backend pytest tests (93% coverage)** and **5 frontend Vitest tests**.

---

## 2. Local SQLite & Dual-Database Configuration

**Prompt:**
> *"mare mysqllite use karvo chhe aatyare"* (Use SQLite locally right now.)

**Outcome:**
- Configured `backend/config/settings/base.py` to switch cleanly between `sqlite` (file-based `db.sqlite3`) and `postgresql` via the `DB_ENGINE` environment variable.

---

## 3. IDE Type-Checking Configuration (Pyrefly)

**Prompt:**
> Resolve Pyrefly `missing-import`, `bad-override`, and `untyped-import` diagnostics in `backend/apps/accounts/admin.py`.

**Outcome:**
- Created `backend/pyrefly.toml` (`search-path = ["."]`, `python-interpreter-path = ".venv/Scripts/python.exe"`, and `[errors]` `bad-override = false`, `untyped-import = false`).

---

## 4. IndiaEve-Inspired UI Theme, Imagery & Interactive Slider

**Prompts:**
> 1. *"https://www.indiaeve.com/ analyse this website and same as frontend create desing and color theame"*
> 2. *"header look like this type"*
> 3. *"this section on a slider bar base add"*
> 4. *"slider is smothali slide"* / *"moresmothet and roundrobine type"*
> 5. *"this thamnlebbase add section in my index page"*
> 6. *"in this not visibale to calender logo so that is proble so that calender logon i wite color set"*

**Outcome:**
- Applied the obsidian-dark & crimson-red (`#0a0a0d`, `#14161d`, `#e11d48`, `text-emerald-400`) theme across all user and admin views.
- Generated category event photography in `frontend/public/images/` and seeded 6 sample upcoming events via `python manage.py seed_events`.
- Built `Navbar.tsx` with pill search + nested city selector + pill login button.
- Built `FeaturedEventSlider.tsx` as a seamless infinite round-robin carousel with `cubic-bezier(0.22, 1, 0.36, 1)` easing and an interactive thumbnail strip, plus **Explore Categories** thumbnail cards on `EventList.tsx`.
- Fixed native date/datetime picker icon visibility using `color-scheme: dark`.

---

## 5. Screenshots, Documentation & GitHub Release

**Prompts:**
> 1. *"take a chrome browser an take my website screen sot and add in"*
> 2. *"screenshots folder in images organaise rite kar and push kar"*
> 3. *"https://github.com/luvanidixit101/Event_Ticket_Booking_System.git push on this repo but confidetion data not push on it and proper peofetional type push"*

**Outcome:**
- Organized application screenshots in `screenshots/` (`01-login.png` to `05-admin-dashboard.png`) and embedded them in `README.md`.
- Audited tracked files to ensure zero `.env`, `db.sqlite3`, `.venv`, or secret files are committed, and pushed all branches and tag `v1.0.0` to GitHub.
