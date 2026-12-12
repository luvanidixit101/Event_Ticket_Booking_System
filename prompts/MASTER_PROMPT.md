# Complete Workflow & Functionality Implementation Prompt
## Project: Event Ticket Booking System

Act as a senior full-stack developer. Extend the Event Ticket Booking System by implementing complete, interconnected workflows for all user roles and functionalities.

**Important:** Every feature must work from frontend to backend to PostgreSQL. Do not create UI-only features, dummy buttons, static data, or incomplete API integrations.

### 1. User Registration & Authentication Workflow

Implement the complete authentication lifecycle:

1. User opens the website.
2. User can register with name, email and password.
3. Validate all required fields.
4. Check email uniqueness.
5. Hash passwords securely.
6. After successful registration, redirect to login.
7. User logs in with email and password.
8. Backend verifies credentials.
9. Generate JWT access and refresh tokens.
10. Store authentication securely.
11. Redirect users to their appropriate dashboard.
12. Implement logout.
13. Handle expired tokens and unauthorized requests.
14. Prevent normal users from accessing admin functionality.

Roles:
- USER
- ADMIN

### 2. User Dashboard Workflow

After login, users should access a personalized dashboard.

Features:
- Welcome message with user information.
- Browse upcoming events.
- Featured and popular events.
- Search events.
- Filter events.
- View available seats.
- View ticket prices.
- View booking history.
- View confirmed and cancelled bookings.
- Quick access to event details.
- Profile information.

### 3. Event Browsing & Searching Workflow

Implement complete event discovery.

Event categories:
- Concert
- Conference
- Sports
- Theatre
- Other

Search functionality:
- Search by event name.
- Search by venue.
- Filter by category.
- Filter by date range.
- Filter by minimum and maximum ticket price.
- Combine multiple filters.
- Sort by date and price.
- Pagination.

Event cards must display:
- Event image
- Event name
- Category
- Venue
- Date and time
- Ticket price
- Available seats
- View Details button
- Book Tickets button

Only upcoming events should appear in the default upcoming-events listing.

### 4. Event Details Workflow

When a user selects an event:

1. Open the event details page.
2. Display complete event information.
3. Show venue, date, time and description.
4. Show ticket price.
5. Show available seats.
6. Display booking availability.
7. Allow ticket quantity selection.
8. Calculate total price dynamically.
9. Validate ticket quantity.
10. Proceed to booking confirmation.

Do not allow bookings for sold-out or already-started events.

### 5. Ticket Booking Workflow

Implement the following complete process:

User selects an event
→ Selects ticket quantity
→ System validates availability
→ System calculates total price
→ User reviews booking details
→ User confirms booking
→ Backend creates booking record
→ Available seats decrease
→ Booking status becomes CONFIRMED
→ Confirmation page appears
→ Booking appears in My Bookings.

Example:

Event ticket price = ₹500

User selects 2 tickets.

Total = ₹500 × 2 = ₹1,000.

Store:
- Booking ID
- User ID
- Event ID
- Ticket quantity
- Ticket price at booking time
- Total amount
- Booking date and time
- Booking status

Use database transactions and row-level locking to prevent overselling when multiple users book simultaneously.

### 6. My Bookings Workflow

Create a complete booking management page.

Display:
- Booking ID
- Event name
- Event date
- Venue
- Number of tickets
- Total price
- Booking date
- Booking status

Provide:
- View booking details.
- View confirmed bookings.
- View cancelled bookings.
- Cancel eligible bookings.
- Show appropriate status badges.

Cancellation button must only appear when cancellation is allowed.

### 7. Booking Cancellation Workflow

Implement this complete process:

User opens My Bookings
→ Selects a confirmed booking
→ Clicks Cancel Booking
→ System checks booking ownership
→ Checks whether the event has started
→ Shows cancellation confirmation
→ User confirms
→ Booking status changes to CANCELLED
→ Seats are restored
→ Updated booking appears in history
→ Success notification appears.

Business rules:
- Only the booking owner can cancel.
- Cancellation is permitted only before the event starts.
- Cancelled bookings cannot be cancelled again.
- Restore the exact number of seats.
- Use database transactions.
- Prevent duplicate cancellation requests.

### 8. Admin Authentication & Dashboard Workflow

Create a separate admin dashboard.

Admin capabilities:

**Dashboard overview**
- Total users.
- Total events.
- Upcoming events.
- Total bookings.
- Confirmed bookings.
- Cancelled bookings.
- Sold-out events.

**Event Management**
- Add new event.
- View all events.
- View event details.
- Edit event.
- Delete event.
- Add additional seats.
- Search and filter events.

**Booking Management**
- View all bookings.
- Search bookings by ID.
- Filter bookings by status.
- View booking details.
- View booking user details.
- View event-wise booking information.

Normal users must never access admin APIs.

### 9. Admin Add Event Workflow

Admin Dashboard
→ Manage Events
→ Click Add Event
→ Enter event information
→ Validate the form
→ Check unique event code
→ Save event in PostgreSQL
→ Display success notification
→ Refresh event listing
→ Make the event available for browsing.

Required fields:
- Event name
- Unique event code
- Venue
- Category
- Description
- Event date
- Event time
- Ticket price
- Total seats
- Optional event image.

### 10. Admin Update Event Workflow

Admin selects an event
→ Clicks Edit
→ Existing information is loaded
→ Admin updates details
→ Backend validates changes
→ Duplicate event code is rejected
→ PostgreSQL is updated
→ Updated information appears throughout the application.

Do not silently modify historical booking prices. Preserve the original ticket price stored in each booking.

### 11. Admin Delete Event Workflow

Admin selects event
→ Clicks Delete
→ Confirmation dialog appears
→ Backend checks booking dependencies
→ Event deletion is handled safely
→ Updated event listing appears.

Do not delete historical booking records or create broken booking references. Use an appropriate deletion restriction or soft-delete strategy when bookings exist.

### 12. Admin Add Seats Workflow

Admin opens an existing event
→ Selects Add Seats
→ Enters additional seat quantity
→ Backend validates the quantity
→ Updates total and available seats
→ Displays updated availability.

Example:

Existing total seats: 100

Existing available seats: 20

Admin adds: 50

New total seats: 150

New available seats: 70

Previously booked tickets must remain unchanged.

### 13. Notification & Error Handling Workflow

Implement consistent, user-friendly notifications.

Success examples:
- Registration completed successfully.
- Login successful.
- Event created successfully.
- Booking confirmed successfully.
- Booking cancelled successfully.
- Seats updated successfully.

Validation examples:
- Email address is already registered.
- Invalid email or password.
- Please select at least one ticket.
- Selected ticket quantity exceeds available seats.
- This event has already started.
- This event is sold out.
- You are not authorized to perform this action.
- This booking cannot be cancelled.
- Event code already exists.

Never expose raw database errors, stack traces or developer-oriented exceptions to users.

### 14. Database Relationships

Create properly related PostgreSQL models.

User:
- id
- name
- email
- password
- role
- created_at

Event:
- id
- event_code
- name
- venue
- category
- description
- event_date
- ticket_price
- total_seats
- available_seats
- image
- created_at
- updated_at

Booking:
- id
- user_id (ForeignKey)
- event_id (ForeignKey)
- tickets
- ticket_price_at_booking
- total_price
- booking_date
- status
- created_at
- updated_at

Add appropriate indexes, unique constraints, foreign keys and validation.

### 15. API Integration Workflow

Connect every frontend feature with its actual backend API.

Implement:
- Centralized Axios instance.
- JWT request interceptor.
- Token refresh handling.
- Protected routes.
- Role-based access.
- Centralized API error handling.
- Loading indicators.
- Empty states.
- Success and failure notifications.

Do not use hardcoded event data in production functionality.

### 16. Testing Workflow (TDD)

Follow Red-Green-Refactor.

Write tests for:

**Authentication**
- User registration.
- Duplicate email.
- Successful login.
- Invalid credentials.
- JWT authorization.
- Role permissions.

**Events**
- Create event.
- Duplicate event code.
- Update event.
- Delete event.
- Search and filters.
- Past events.

**Bookings**
- Successful booking.
- Multiple ticket booking.
- Zero ticket rejection.
- Negative ticket rejection.
- Insufficient seats.
- Concurrent booking.
- Booking past events.
- Correct total price.

**Cancellation**
- Successful cancellation.
- Unauthorized cancellation.
- Cancellation after event starts.
- Duplicate cancellation.
- Correct seat restoration.

**Admin**
- Add seats.
- Update events.
- Delete events with booking dependencies.
- Prevent USER access to admin operations.

Also test important frontend workflows.

Generate an actual test report.

### 17. Complete End-to-End User Journeys

Verify these scenarios from beginning to end:

**Journey A: New User**
Register → Login → Browse Events → View Details → Book Tickets → View Confirmation → My Bookings.

**Journey B: Existing User**
Login → Search Event → Apply Filters → Select Event → Book Multiple Tickets → Check Booking History.

**Journey C: Cancel Booking**
Login → My Bookings → Select Booking → Cancel → Confirm → Check Restored Seats.

**Journey D: Admin Creates Event**
Admin Login → Dashboard → Add Event → Save → Verify Event in Public Event Listing.

**Journey E: Admin Updates Event**
Admin Login → Manage Events → Edit Event → Save → Verify Updated Information.

**Journey F: Admin Adds Seats**
Admin Login → Manage Events → Select Event → Add Seats → Verify Updated Availability.

**Journey G: Authorization**
Normal User → Attempt Admin API → Receive HTTP 403 Forbidden.

### 18. Final Quality Requirements

Before declaring the project complete:

1. Run database migrations.
2. Run backend tests.
3. Run frontend tests.
4. Start backend and frontend.
5. Verify API integration.
6. Verify all user workflows.
7. Verify all admin workflows.
8. Verify database updates.
9. Fix errors and broken functionality.
10. Check responsive design.
11. Update README.md.
12. Document environment variables.
13. Document API endpoints.
14. Add screenshots guidance.
15. Add the mandatory My AI Usage section.
16. Preserve original AI conversation history in prompts/.

---

# GitHub Branch & Commit Management Instructions

Act as a professional Git and GitHub workflow manager for my Event Ticket Booking System.

I want to develop this project using functionality-based branches and meaningful commits.

## Branching Strategy

Use the following branches:

- main: Production-ready code.
- develop: Integration branch.
- feature/project-setup
- feature/authentication
- feature/user-profile
- feature/events
- feature/event-search
- feature/bookings
- feature/booking-cancellation
- feature/seat-management
- feature/admin-dashboard
- feature/frontend-integration
- test/integration
- docs/project-documentation

## Mandatory Rules

1. Never develop all functionalities directly in main.
2. Start every new feature from develop.
3. Create a separate branch for each major functionality.
4. Complete one functionality before starting the next.
5. Write tests before implementing business logic (TDD).
6. Follow Red-Green-Refactor.
7. Make multiple small commits for meaningful changes.
8. Use Conventional Commits.

## Commit Message Format

Use:
- feat: New functionality
- fix: Bug fixes
- test: Test cases
- refactor: Code improvements
- docs: Documentation
- chore: Project configuration
- style: Formatting changes

## AI Co-author Requirement

For every AI-assisted commit, include the required Co-authored-by trailer in the commit message, using the correct configured AI identity.

## Final Release

After all features are completed:

1. Run the complete backend test suite.
2. Run the complete frontend test suite.
3. Verify all user and admin workflows.
4. Merge develop into main using a Pull Request.
5. Tag the final release as v1.0.0.
