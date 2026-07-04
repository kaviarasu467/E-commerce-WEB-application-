# Marketplace — Full-Stack E-Commerce App

A basic online store built with the MERN-style stack: **MongoDB, Express, React, Node.js**.

## Features

- **Product catalog** — browse, search by keyword, filter by category
- **Cart & checkout** — add to cart, adjust quantities, place an order with a shipping address
- **Authentication** — register / log in with JWT-based sessions
- **Role-based access** — `user` and `admin` roles enforced both in the API and the UI
- **Admin panel** — create/edit/delete products, view all orders, update order status
- **Order tracking** — customers see their order history and a status timeline (pending → processing → shipped → delivered)

## Tech stack

| Layer     | Tech |
|-----------|------|
| Frontend  | React 18, React Router, Tailwind CSS, Vite, Axios |
| Backend   | Node.js, Express |
| Database  | MongoDB (Mongoose) |
| Auth      | JSON Web Tokens (JWT), bcrypt for password hashing |

## Project structure

```
ecommerce-app/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── models/                   # User, Product, Order schemas
│   ├── controllers/              # Route handler logic
│   ├── routes/                   # Express routers
│   ├── middleware/                # JWT auth + admin guard, error handler
│   ├── seed/seedData.js          # Sample data loader
│   └── server.js                 # App entry point
└── frontend/
    └── src/
        ├── api/axios.js          # Axios instance w/ auth header
        ├── context/               # Auth + Cart global state
        ├── components/            # Navbar, ProductCard, route guards
        └── pages/                 # Screens, incl. pages/admin/*
```

## Getting started

### Prerequisites
- Node.js 18+
- A MongoDB instance — either a local install, or a free cluster on MongoDB Atlas

### 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# then edit .env and set MONGO_URI and JWT_SECRET
npm run seed      # loads demo users + demo products
npm run dev        # starts the API on http://localhost:5000
```

Demo accounts created by the seed script:
- **Admin:** admin@example.com / admin123
- **User:** jane@example.com / password123

### 2. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev        # starts the app on http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://localhost:5000`, so no extra config is needed.

### 3. Try it out

1. Open http://localhost:5173
2. Browse products, add a few to your cart
3. Log in as `jane@example.com` and complete checkout
4. Log in as `admin@example.com`, go to **Admin**, add/edit products, and update order statuses

## API reference

| Method | Endpoint                  | Access        | Description                     |
|--------|----------------------------|---------------|----------------------------------|
| POST   | /api/auth/register          | Public        | Create a user account            |
| POST   | /api/auth/login              | Public        | Log in, returns JWT              |
| GET    | /api/auth/profile             | Private       | Get current user profile          |
| GET    | /api/products                | Public        | List products (search/filter/paginate) |
| GET    | /api/products/:id             | Public        | Get a single product              |
| POST   | /api/products                | Admin         | Create a product                  |
| PUT    | /api/products/:id             | Admin         | Update a product                  |
| DELETE | /api/products/:id             | Admin         | Delete a product                  |
| POST   | /api/orders                   | Private       | Place an order (checkout)         |
| GET    | /api/orders/my                | Private       | Get the logged-in user's orders   |
| GET    | /api/orders/:id                | Private       | Get one order (owner or admin)    |
| GET    | /api/orders                    | Admin         | List all orders (filter by status)|
| PUT    | /api/orders/:id/status          | Admin         | Update an order's status          |

## Notes & next steps

- Passwords are hashed with bcrypt; JWTs are issued on login/register and sent as `Bearer` tokens.
- Stock levels are decremented server-side at checkout, and product price/stock are always re-read from the database rather than trusted from the client — this prevents cart tampering.
- This is a learning-focused build. For production you'd want to add: real payment processing (Stripe/PayPal), image uploads (S3/Cloudinary) instead of raw image URLs, email notifications, refresh tokens, and rate limiting.
