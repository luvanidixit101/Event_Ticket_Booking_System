# API Documentation

Base URL: `http://127.0.0.1:8000/api`

All protected endpoints require the `Authorization: Bearer <access_token>` header.

## Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account (`name`, `email`, `password`). |
| `POST` | `/api/auth/login` | Public | Authenticate with `email` and `password`; returns `user` and `tokens` (`access`, `refresh`). |
| `POST` | `/api/auth/refresh` | Public | Exchange a valid `refresh` token for a new `access` token. |
| `POST` | `/api/auth/logout` | Authenticated | Blacklist the `refresh` token. |
| `GET` | `/api/auth/me` | Authenticated | Return the current user's profile. |

## Events (`/api/events`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/events` | Authenticated | List upcoming active events (`?include_past=true` includes past events). |
| `GET` | `/api/events/search` | Authenticated | Filter by `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, `max_price`, `ordering`, `page`. |
| `POST` | `/api/events` | Admin only | Create a new event with unique `event_code`. |
| `GET` | `/api/events/:id` | Authenticated | Retrieve full details for a single event. |
| `PUT` / `PATCH` | `/api/events/:id` | Admin only | Update event details without altering historical booking prices. |
| `DELETE` | `/api/events/:id` | Admin only | Hard-delete if no bookings exist; soft-delete (`is_active=False`) if bookings exist. |
| `POST` | `/api/events/:id/add-seats` | Admin only | Add seats (`{ "seats": 50 }`), increasing both `total_seats` and `available_seats`. |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets (`{ "tickets": 2 }`) atomically. |

## Bookings (`/api/bookings`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bookings/me` | Authenticated | List logged-in user's bookings (supports `?status=CONFIRMED` or `CANCELLED`). |
| `GET` | `/api/bookings/:id` | Owner / Admin | Retrieve details of a single booking. |
| `POST` | `/api/bookings/:id/cancel` | Booking Owner | Cancel a `CONFIRMED` booking before the event starts and restore seats. |

## Admin (`/api/admin`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Admin only | Aggregate metrics (`total_users`, `total_events`, `upcoming_events`, `total_bookings`, `confirmed_bookings`, `cancelled_bookings`, `sold_out_events`). |
| `GET` | `/api/admin/bookings` | Admin only | List all bookings, filterable by `booking_id`, `status`, and `event_id`. |
