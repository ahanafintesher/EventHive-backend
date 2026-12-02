# EventHive Backend

A RESTful backend API for an event management and ticket booking platform. EventHive allows attendees to explore events, book tickets, and manage their bookings. Organizers can create, update, and manage their own events.

## Live Deployment

**Live API:** https://eventhive-backend-green.vercel.app/

**GitHub Repository:** https://github.com/ahanafintesher/EventHive-backend

**Interview Question Video:** https://drive.google.com/file/d/1VQOXKhJKmEI6OuYtUfEgchZHP-K7eEPB/view?usp=sharing

## Project Overview

EventHive is an event management backend application built with Node.js, Express.js, TypeScript, and PostgreSQL.

The application provides authentication, role-based authorization, event management, and booking functionality. It ensures secure access to protected routes and maintains booking and seat availability consistency.

There are two types of users:

- **Attendee:** Can browse events, search for events, book tickets, view their bookings, and cancel their own bookings.
- **Organizer:** Can perform attendee activities (except booking their own events) and create, update, and delete their own events.

## Features

- User registration and login.
- JWT-based authentication.
- Role-based authorization (Attendee and Organizer).
- Password hashing using bcrypt.
- Public event listing and event details.
- Event search by title and description.
- Organizer-specific event creation, updating, and deletion.
- Event ownership verification.
- Ticket booking with automatic price calculation.
- Automatic seat availability management.
- Booking history for authenticated users.
- Booking cancellation with seat restoration.
- Prevention of booking past events.
- Prevention of organizers booking their own events.
- Prevention of deleting events with confirmed bookings.
- Centralized error handling.
- PostgreSQL database integration using parameterized queries.

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend framework |
| TypeScript | Programming language |
| PostgreSQL | Relational database |
| pg | PostgreSQL native driver |
| JWT | Authentication |
| bcrypt | Password hashing |
| dotenv | Environment variable management |
| tsup | Production build |
| tsx | Development server |
| CORS | Cross-origin resource sharing |

## Installation and Setup

### Prerequisites

Make sure you have the following installed:

- Node.js 22.x or 24.x LTS
- npm
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/ahanafintesher/EventHive-backend.git
```

### 2. Navigate to the project directory

```bash
cd EventHive-backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory and add the following variables:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

Replace the placeholder values with your actual configuration.

### 5. Run the development server

```bash
npm run dev
```

The development server will start using `tsx`.

### 6. Build the project

```bash
npm run build
```

### 7. Run the production build locally

```bash
npm start
```

The application will run on the configured port.

## Environment Variables

| Variable | Description |
|---|---|
| PORT | Server port |
| DATABASE_URL | PostgreSQL database connection string |
| JWT_SECRET | Secret key used for signing JWT tokens |
| JWT_EXPIRES_IN | JWT token expiration duration |

**Important:** Never commit your actual `.env` file or database credentials to a public repository. Use `.env.example` to document the required variables.

## API Documentation

### Base URL

**Production:**

```text
https://eventhive-backend-green.vercel.app
```

**API Prefix:**

```text
/api/v1
```

### Response Format

All successful API responses follow this structure:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error responses follow this structure:

```json
{
  "success": false,
  "message": "Error message",
  "error": {
    "statusCode": 400
  }
}
```

---

## 1. Authentication APIs

### 1.1 Register a User

**Endpoint:**

```http
POST /api/v1/auth/signup
```

**Access:** Public

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password@123",
  "role": "attendee"
}
```

**Available Roles:**
- `attendee`
- `organizer`

The role field is optional. If omitted, the default role is `attendee`.

**Success Status:** `201 Created`

### 1.2 Login a User

**Endpoint:**

```http
POST /api/v1/auth/login
```

**Access:** Public

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "Password@123"
}
```

**Success Status:** `200 OK`

**Response includes:**
- JWT access token.
- Authenticated user information (id, name, email, role).

---

## 2. Event APIs

### 2.1 Create an Event

**Endpoint:**

```http
POST /api/v1/events
```

**Access:** Organizer only

**Request Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**

```json
{
  "title": "TypeScript Masterclass",
  "description": "Learn TypeScript from the basics.",
  "category": "Technology",
  "date": "2027-08-20T10:00:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 1500
}
```

The organizer ID is taken from the authenticated user's token. Available seats are initialized automatically.

**Success Status:** `201 Created`

### 2.2 Get All Events

**Endpoint:**

```http
GET /api/v1/events
```

**Access:** Public

Returns all events, ordered by newest first.

**Success Status:** `200 OK`

### 2.3 Search Events

**Endpoint:**

```http
GET /api/v1/events?search=TypeScript
```

**Access:** Public

Searches events by title or description using case-insensitive partial matching.

**Success Status:** `200 OK`

### 2.4 Get a Single Event

**Endpoint:**

```http
GET /api/v1/events/:id
```

**Access:** Public

Returns the details of a specific event, including organizer information.

**Example:**

```http
GET /api/v1/events/1
```

**Success Status:** `200 OK`

### 2.5 Update an Event

**Endpoint:**

```http
PATCH /api/v1/events/:id
```

**Access:** Event-owning organizer only

**Request Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Example Request Body:**

```json
{
  "title": "Updated TypeScript Masterclass",
  "total_seats": 120,
  "price": 1800
}
```

Only the provided fields are updated.

When total seats are changed, available seats are recalculated based on confirmed bookings. The total seat count cannot be reduced below the number of tickets already sold.

**Success Status:** `200 OK`

### 2.6 Delete an Event

**Endpoint:**

```http
DELETE /api/v1/events/:id
```

**Access:** Event-owning organizer only

**Request Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

An event cannot be deleted if it has confirmed bookings.

**Success Status:** `200 OK`

**Success Response:**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

---

## 3. Booking APIs

All booking endpoints require authentication.

### 3.1 Create a Booking

**Endpoint:**

```http
POST /api/v1/bookings
```

**Access:** Authenticated attendees and organizers

**Request Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Booking Rules:**

- The event must exist.
- Users cannot book past events.
- Organizers cannot book their own events.
- Requested tickets must not exceed available seats.
- Total price is calculated automatically.
- Available seats are decreased after successful booking.

**Success Status:** `201 Created`

### 3.2 Get My Bookings

**Endpoint:**

```http
GET /api/v1/bookings
```

**Access:** Authenticated users

**Request Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

Returns only the authenticated user's bookings, ordered by newest first.

Each booking includes:
- Booking ID.
- Event information.
- Number of tickets booked.
- Total price.
- Booking status.
- Booking creation date.

**Success Status:** `200 OK`

### 3.3 Cancel a Booking

**Endpoint:**

```http
PATCH /api/v1/bookings/:id/cancel
```

**Access:** Authenticated booking owner

**Request Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Example:**

```http
PATCH /api/v1/bookings/1/cancel
```

**Cancellation Rules:**

- Only the booking owner can cancel the booking.
- Already cancelled bookings cannot be cancelled again.
- Bookings cannot be cancelled after the event has started.
- Available seats are restored after successful cancellation.

**Success Status:** `200 OK`

---

## Authentication and Authorization

EventHive uses JSON Web Tokens (JWT) to authenticate users.

After successful login, the API returns an access token.

Include the token in the Authorization header when accessing protected endpoints:

```http
Authorization: Bearer <JWT_TOKEN>
```

The API also supports sending the raw JWT token without the `Bearer` prefix.

### Authorization Rules

| Role | Permissions |
|---|---|
| Attendee | Browse events, search events, create bookings, view own bookings, cancel own bookings |
| Organizer | Browse and search events, manage own events, book other organizers' events, view and cancel own bookings |

### Common HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Bad request or validation error |
| 401 | Unauthorized or invalid/expired token |
| 403 | Forbidden or insufficient permissions |
| 404 | Requested resource not found |
| 409 | Conflict, such as duplicate registration or an already cancelled booking |
| 500 | Internal server error |

## Database

EventHive uses PostgreSQL as its relational database.

The database contains the following main entities:

- **users:** Stores user information, credentials, and roles.
- **events:** Stores event details, organizer references, seat availability, and pricing.
- **bookings:** Stores booking information, ticket quantities, total prices, and booking statuses.

Database operations use the PostgreSQL `pg` package and parameterized SQL queries.

## Production Deployment

The backend is deployed on Vercel and uses a PostgreSQL database hosted on Neon.

**Production API URL:**

https://eventhive-backend-green.vercel.app/

**Example API Request:**

```http
GET https://eventhive-backend-green.vercel.app/api/v1/events
```

## Interview Question Video

The interview question video is available here:

[Watch EventHive Interview Question Video](https://drive.google.com/file/d/1VQOXKhJKmEI6OuYtUfEgchZHP-K7eEPB/view?usp=sharing)

## Author

**Ahanaf Intesher**

- GitHub: https://github.com/ahanafintesher
- LinkedIn: https://www.linkedin.com/in/ahanafintesher/
- Portfolio: https://portfolio-eight-black-76g2a6w3zj.vercel.app/

---

**EventHive Backend — Built with Node.js, Express.js, TypeScript, and PostgreSQL.**
