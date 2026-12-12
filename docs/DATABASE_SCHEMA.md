# Database Schema

The system uses relational models compatible with both **PostgreSQL** and **SQLite** via Django ORM.

## Tables & Relationships

### 1. `accounts_user`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | BigAutoField | Primary Key |
| `name` | VARCHAR(150) | Not Null |
| `email` | VARCHAR(254) | Unique, Indexed |
| `password` | VARCHAR(128) | Not Null (PBKDF2 hashed) |
| `role` | VARCHAR(10) | `USER` or `ADMIN`, Indexed |
| `is_active` | BOOLEAN | Default `True` |
| `is_staff` | BOOLEAN | Default `False` |
| `created_at` | TIMESTAMP | Auto-set on creation |

### 2. `events_event`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | BigAutoField | Primary Key |
| `event_code` | VARCHAR(50) | Unique, Indexed |
| `name` | VARCHAR(255) | Indexed |
| `venue` | VARCHAR(255) | Indexed |
| `category` | VARCHAR(30) | `Concert`, `Conference`, `Sports`, `Theatre`, `Other`, Indexed |
| `description` | TEXT | Not Null |
| `event_date` | TIMESTAMP | Indexed |
| `ticket_price` | DECIMAL(10, 2) | `>= 0.00` |
| `total_seats` | INTEGER | Positive |
| `available_seats` | INTEGER | Positive |
| `image` | VARCHAR(100) | Nullable |
| `is_active` | BOOLEAN | Default `True`, Indexed |
| `created_at` | TIMESTAMP | Auto-set on creation |
| `updated_at` | TIMESTAMP | Auto-updated |

### 3. `bookings_booking`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | BigAutoField | Primary Key |
| `user_id` | BIGINT | Foreign Key -> `accounts_user(id)` (`PROTECT`) |
| `event_id` | BIGINT | Foreign Key -> `events_event(id)` (`PROTECT`) |
| `tickets` | INTEGER | `>= 1` |
| `ticket_price_at_booking` | DECIMAL(10, 2) | Snapshot at booking time |
| `total_price` | DECIMAL(12, 2) | `ticket_price_at_booking * tickets` |
| `booking_date` | TIMESTAMP | Indexed |
| `status` | VARCHAR(20) | `CONFIRMED` or `CANCELLED`, Indexed |
| `created_at` | TIMESTAMP | Auto-set on creation |
| `updated_at` | TIMESTAMP | Auto-updated |
