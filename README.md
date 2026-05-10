# Book Catalog API

A production-ready RESTful API for managing a book catalog, built with Node.js, Express.js, and MongoDB. Features JWT authentication, per-route rate limiting, input validation, ownership-based access control, and a centralised error-handling pipeline.

🔗 **[Live API](https://book-catalog-api-5rv4.onrender.com)** · **[GitHub Repo](https://github.com/YaminiKamalpuria/book-catalog-api)**

---

## API Endpoints

### Auth — `/api/users`
> Auth routes are rate-limited to **10 requests per 15 minutes** per IP.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/users/register` | ❌ | Register a new user |
| `POST` | `/api/users/login` | ❌ | Login and receive JWT |

### Books — `/api/books`
> All routes are covered by global rate limiting (**100 requests per 15 minutes** per IP).

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/books` | ❌ | Get all books (with creator info) |
| `GET` | `/api/books/:id` | ❌ | Get a single book by ID |
| `POST` | `/api/books` | ✅ | Create a new book |
| `PUT` | `/api/books/:id` | ✅ | Update a book (owner only) |
| `DELETE` | `/api/books/:id` | ✅ | Delete a book (owner only) |

---

## Features

### 🔐 JWT Authentication
- Register and login return a signed JWT (7-day expiry)
- `protect` middleware validates Bearer token on every protected route
- Handles `TokenExpiredError` and `JsonWebTokenError` separately with clear error messages
- Password field excluded from all queries via `select: false`

### 🛡️ Input Validation (express-validator)
- All request bodies validated before reaching controllers
- Register: name (2–50 chars), valid email, password (min 6 chars, must contain uppercase + number)
- Create/update book: title (max 200), author (2–100), genre (max 50), price (non-negative float), inStock (boolean)
- Validation errors returned as a structured array: `[{ field, message }]`

### 🚦 Per-Route Rate Limiting
- **Global limiter**: 100 requests / 15 min (all routes)
- **Auth limiter**: 10 requests / 15 min (`/api/users` only) — prevents brute-force attacks
- Rate limit headers returned via `standardHeaders: true`

### 🔒 Ownership-Based Access Control
- Update and delete operations verify `book.createdBy === req.user._id` before applying changes
- Returns `403 Forbidden` if a user attempts to modify another user's book
- Only allowed fields (`title`, `author`, `genre`, `price`, `inStock`) can be updated — no mass assignment

### ⚠️ Centralised Error Handling
- Single `errorHandler` middleware catches all unhandled errors
- Handles: `CastError` (invalid ObjectId), duplicate key (`11000`), Mongoose `ValidationError`, JWT errors
- All responses use a consistent `{ success, message, data }` structure via a shared `utils/response.js` helper

### 📋 Request Logging
- Morgan logger — `combined` format in production, `dev` format in development

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (>= 16) |
| Framework | Express.js 4 |
| Database | MongoDB, Mongoose ODM |
| Auth | JWT (jsonwebtoken), bcryptjs (12 rounds) |
| Validation | express-validator |
| Rate Limiting | express-rate-limit |
| Logging | Morgan |
| Deployment | Render |

---

## Project Structure

```
book-catalog-api/
├── config/
│   └── db.js                 # MongoDB connection
├── controllers/
│   ├── bookController.js     # Book CRUD logic
│   └── userController.js     # Register & login logic
├── middleware/
│   ├── auth.js               # JWT protect middleware
│   ├── errorHandler.js       # Centralised error handler
│   └── validate.js           # express-validator rule sets
├── models/
│   ├── Book.js               # Book schema (title, author, genre, price, inStock, createdBy)
│   └── User.js               # User schema (name, email, password — hashed via pre-save hook)
├── routes/
│   ├── bookRoutes.js         # Book route definitions
│   └── userRoutes.js         # User route definitions
├── utils/
│   └── response.js           # sendSuccess / sendError helpers
└── server.js                 # App entry point, rate limiters, route mounting
```

---

## Getting Started

### Prerequisites
- Node.js >= 16
- MongoDB (local or Atlas)

### Installation

```bash
git clone https://github.com/YaminiKamalpuria/book-catalog-api.git
cd book-catalog-api
npm install
```

Create a `.env` file:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
```

```bash
npm run dev
```

API runs at `http://localhost:5000`

---

## Example Requests

**Register**
```http
POST /api/users/register
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Secret123"
}
```

**Create a Book** *(requires Bearer token)*
```http
POST /api/books
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "The Pragmatic Programmer",
  "author": "Andrew Hunt",
  "genre": "Technology",
  "price": 39.99,
  "inStock": true
}
```

**Get All Books** *(public)*
```http
GET /api/books
```

---

## Key Implementation Highlights

- **Consistent response envelope** — `utils/response.js` wraps every response in `{ success, message, data }`, making the API predictable for any client
- **Owner-only mutations** — update and delete check `createdBy` at the controller level, not just in middleware, giving precise 403 error messages
- **Allowlist updates** — `PUT /api/books/:id` iterates an explicit `allowedFields` array before writing, preventing unintended field overwrites
- **ObjectId validation** — every route with `:id` validates the format with `mongoose.Types.ObjectId.isValid()` before hitting the database, avoiding unnecessary DB queries on bad input
- **Separate rate limiters** — auth endpoints get a stricter 10 req/15 min limit while the rest of the API uses 100 req/15 min, balancing security and usability
