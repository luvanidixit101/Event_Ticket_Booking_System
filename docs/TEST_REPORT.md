# Test Report

## Backend Test Suite (`pytest`)

- **Command**: `.\.venv\Scripts\pytest.exe --cov=apps --cov=common`
- **Result**: **43 passed** in 70.45s
- **Total Coverage**: **93%** (1061 statements, 73 missed)

### Modules Covered
- `apps/accounts/tests/` (15 tests):
  - `test_models.py`: Password hashing, email normalization, superuser `ADMIN` role, duplicate email rejection.
  - `test_serializers.py`: Registration validation, duplicate email check, password length validation.
  - `test_views.py`: Register, login JWT issuance, invalid credentials, profile access, logout token blacklisting.
  - `test_permissions.py`: `IsAdminRole` enforcement.
- `apps/events/tests/` (15 tests):
  - `test_models.py`: Event creation, unique `event_code`, `is_sold_out`, `has_started`.
  - `test_services.py`: Initial seat sync, duplicate code rejection, `add_seats` validation & inventory update.
  - `test_views.py`: Admin event CRUD, normal user 403 rejection, upcoming-only default filter.
  - `test_search.py`: Name, venue, category, price range, and ordering filters.
- `apps/bookings/tests/` (10 tests):
  - `test_models.py`: Booking record & `can_cancel` property.
  - `test_booking.py`: Multi-ticket booking, price snapshot preservation, zero/negative ticket rejection, insufficient seats, past event rejection.
  - `test_cancellation.py`: Owner cancellation & seat restoration, duplicate cancellation rejection, unauthorized cancellation (403), past-event cancellation rejection.
  - `test_concurrency.py`: Concurrent booking thread test verifying zero overselling.
- `tests/test_api_integration.py` (3 end-to-end journey tests covering Journeys A–G):
  - Journey A: New user registration -> login -> browse -> book -> my bookings.
  - Journeys B & C: Search/filter -> multi-ticket booking -> cancel -> seat restoration.
  - Journeys D, E, F, G: Admin dashboard, create/update event, add seats, and normal user HTTP 403 enforcement.

## Frontend Test Suite (`vitest`) & Build

- **Test Command**: `npm test` (`vitest run`)
  - **Result**: **5 passed** (`src/tests/AppWorkflows.test.tsx`)
  - Covers `EventCard` availability/sold-out/started states, `Login` form submission, and `Register` password validation.
- **Production Build**: `npm run build` (`tsc -b && vite build`)
  - **Result**: Passed with 0 TypeScript errors (`dist/` bundle generated cleanly).
