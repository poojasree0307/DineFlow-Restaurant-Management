# DineFlow - Restaurant Management System

A full-stack **Restaurant Management System** built with the MERN stack
(MongoDB, Express, React, Node.js). It includes a public restaurant site with
online ordering and table reservations on the customer side, plus a complete
admin dashboard for running the restaurant.

**Stack:** React 18 + Vite | Express 4 | MongoDB (Mongoose) | JWT Auth | Recharts

---

## Features

### Customer side
- **Menu browsing** with live search, category/price filters and pagination
- **Shopping cart** (persisted) with delivery vs. collection and payment-method choices
- **Checkout** with mock card payments (a card number ending in `1` always fails)
- **Order tracking** - view and follow order status in real time
- **Table reservations** - book a table; contact details are auto-filled for logged-in users
- **User accounts** - register, login, and manage your profile

### Admin side (`/admin`)
- **Dashboard** - revenue, orders, reservations and traffic charts (Recharts)
- **Menu management** - create, edit, delete, upload images, toggle availability
- **Order management** - filter, search, and update order status
- **Reservation management** - confirm, cancel, and assign table numbers
- **Customer management** - search customers and manage their status
- **Activity log** - a live history of everything happening in the system

---

## Project structure

```
restaurant management system/
├── client/            # React + Vite frontend
│   ├── src/
│   │   ├── components/   # Shared UI components
│   │   ├── contexts/     # Auth + Cart state
│   │   ├── layouts/      # Customer & Admin layouts
│   │   ├── pages/        # Customer pages + admin pages
│   │   ├── services/     # Axios API services
│   │   └── utils/        # Helpers, constants, formats
│   └── package.json
├── server/            # Express + MongoDB backend
│   ├── config/        # DB connection
│   ├── controllers/   # Request handlers
│   ├── middleware/    # Auth, upload, error handling
│   ├── models/        # Mongoose schemas
│   ├── routes/        # API routes
│   └── utils/         # Seeding, helpers
└── .env.example       # Root env reference
```

---

## Getting started (local development)

### Prerequisites
- Node.js 18+ (built and tested on Node 22)
- MongoDB running locally (default `mongodb://127.0.0.1:27017`)

### 1. Backend

```bash
cd server
npm install
copy .env.example .env    # Windows (or: cp .env.example .env)
npm run seed              # load demo data (users, menu, orders, reservations)
npm run dev               # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
copy .env.example .env.local
npm run dev               # starts on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

### Demo accounts

| Role     | Email                     | Password   |
| -------- | ------------------------- | ---------- |
| Admin    | `admin@dineflow.com` | `admin123` |
| Customer | `customer@dineflow.com` | `customer123` |

---

## Environment variables

### `server/.env`

| Variable     | Description                                              | Example                                        |
| ------------ | -------------------------------------------------------- | ---------------------------------------------- |
| `MONGO_URI`  | MongoDB connection string                                | `mongodb://127.0.0.1:27017/lavender_table`    |
| `JWT_SECRET` | Secret used to sign JWTs (use a long random string)      | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `PORT`       | API port                                                 | `5000`                                         |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated              | `http://localhost:5173`                       |
| `NODE_ENV`   | `development` or `production`                            | `development`                                  |

### `client/.env.local`

| Variable         | Description      | Example                        |
| ---------------- | ---------------- | ------------------------------ |
| `VITE_API_URL`   | API base URL     | `http://localhost:5000/api`    |

---

## API overview

| Method | Endpoint                    | Access        | Description                    |
| ------ | --------------------------- | ------------- | ------------------------------ |
| GET    | `/api/menu`                 | Public        | List menu (search/filter/page) |
| GET    | `/api/menu/:id`             | Public        | Menu item details              |
| POST   | `/api/auth/register`        | Public        | Create account                 |
| POST   | `/api/auth/login`           | Public        | Login                          |
| GET    | `/api/auth/me`              | User          | Current profile                |
| GET    | `/api/menu/categories`      | Public        | Menu categories                |
| POST   | `/api/menu`                 | Admin         | Create menu item               |
| PUT    | `/api/menu/:id`             | Admin         | Update menu item               |
| DELETE | `/api/menu/:id`             | Admin         | Delete menu item               |
| GET    | `/api/reservations`         | Admin         | All reservations               |
| POST   | `/api/reservations`         | Public*       | Create reservation (auto-links user) |
| GET    | `/api/reservations/my`      | User          | Own reservations               |
| PUT    | `/api/reservations/:id/status` | Admin      | Update reservation status/table |
| GET    | `/api/orders`               | Admin         | All orders (search/filter)     |
| POST   | `/api/orders`               | User          | Place order                    |
| GET    | `/api/orders/my`            | User          | Own orders                     |
| PUT    | `/api/orders/:id/status`    | Admin         | Update order status            |
| GET    | `/api/users`                | Admin         | List customers                 |
| PUT    | `/api/users/:id`            | Admin         | Update user status             |
| GET    | `/api/admin/dashboard`      | Admin         | Dashboard stats + charts       |
| GET    | `/api/admin/activity`       | Admin         | Activity log                   |
| GET    | `/api/admin/recent-orders`  | Admin         | Recent orders                  |

`*` Guests can reserve without an account; logged-in users are linked to their reservation automatically.

---

## Scripts

### Backend (`cd server`)
- `npm run dev` - start with nodemon
- `npm start` - start production-style
- `npm run seed` - seed demo data
- `npm run seed:destroy` - wipe DB then seed

### Frontend (`cd client`)
- `npm run dev` - start Vite dev server
- `npm run build` - production build to `client/dist`
- `npm run preview` - preview the production build

---

## Security

- Passwords hashed with `bcryptjs`
- JWT-based authentication with role-based authorization
- `helmet` security headers, CORS allow-list, `express-rate-limit` on auth routes
- Centralized error handler - no stack traces leaked in production
- Secrets stored in `.env` and excluded from git

---

## Deployment

### Option A - Render + Vercel (recommended)

1. **MongoDB Atlas** - create a free cluster and copy the connection string into `MONGO_URI`.
2. **Backend on Render**
   - New **Web Service**, root directory `server`, build `npm install`, start `node server.js`.
   - Add env vars from `server/.env.example` (set `NODE_ENV=production`, `CLIENT_URL` to your Vercel URL).
   - Note: the `uploads/` folder is local to the instance, so image uploads are ephemeral on free tiers. For persistent images, move storage to Cloudinary or an S3 bucket.
3. **Frontend on Vercel**
   - Import the repo, root directory `client`, build `npm run build`, output `dist`.
   - Set `VITE_API_URL` to your Render API URL (e.g. `https://your-api.onrender.com/api`).
   - Add a rewrite so client-side routes work (a `vercel.json` is included in `client/`).

### Option B - Render Blueprint

A `render.yaml` blueprint is included at the repo root for one-click deployment of
the API to Render.

---

## License

MIT
