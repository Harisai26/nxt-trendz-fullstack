# Nxt Trendz

A full-stack e-commerce app built with the MERN stack. It is a portfolio demonstration: every product, price and image is fictional, and no real orders or payments are processed.

## Features
- Register, login and logout with JWT stored in an HTTP-only cookie
- Product catalogue with debounced search, category / brand / price / rating filters, sorting and server-side pagination
- Product details with image gallery, stock status, reviews and related products
- Cart and wishlist saved in MongoDB, with stock limits enforced on the server
- Checkout with saved addresses and cash on delivery; prices and stock are re-checked on the server
- Order history, order details and cancellation (stock is restored)
- Profile page with address management
- Light and dark mode, skeleton loaders, toasts and responsive layouts

## Tech stack
**Client:** React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui-style components (Radix), Redux Toolkit, TanStack Query, React Router, Axios, Framer Motion, Lucide icons

**Server:** Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, bcrypt, Zod, Vitest, Supertest

## Getting started

You need Node.js 20+ and a MongoDB database (local, or a free MongoDB Atlas cluster).

### 1. Server
```
cd server
npm install
copy .env.example .env
```
Open `server/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`
(generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).

```
npm run seed
npm run dev
```
The API runs on http://localhost:5000/api. The seed script loads the 30 demo products from `server/data/products.json` and writes placeholder images to `server/public/images`.

### 2. Client
Open a second terminal:
```
cd client
npm install
copy .env.example .env
npm run dev
```
Open http://localhost:5173 (use `localhost`, not `127.0.0.1`, so the cookie and CORS settings match).

## Scripts
| Where | Command | What it does |
| --- | --- | --- |
| server | `npm run dev` | API with auto-reload |
| server | `npm run seed` | load demo products |
| server | `npm run build` / `npm start` | compile and run for production |
| server | `npm test` | run API tests |
| client | `npm run dev` | Vite dev server |
| client | `npm run build` | type-check and production build |

## API overview
| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| Users | `PATCH /users/me`, `POST/PUT/DELETE /users/addresses` |
| Products | `GET /products`, `GET /products/filters`, `GET /products/:slug`, `GET/POST /products/:slug/reviews` |
| Cart | `GET /cart`, `POST /cart/items`, `PATCH/DELETE /cart/items/:productId` |
| Wishlist | `GET /wishlist`, `POST/DELETE /wishlist/:productId`, `POST /wishlist/:productId/move-to-cart` |
| Orders | `POST /orders`, `GET /orders`, `GET /orders/:id`, `POST /orders/:id/cancel` |

## Project structure
```
nxt-trendz/
  server/src   config, models, controllers, routes, middleware, services, utils, seed, tests
  client/src   components, pages, hooks, services, store, lib, types
```

## Deployment notes
- Client: deploy `client` to Vercel or Netlify and set `VITE_API_URL` to your API URL (ending in `/api`).
- Server: deploy `server` to Render or Railway with `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` and `CLIENT_URL` (your client URL). In production the auth cookie uses `SameSite=None; Secure`, so both sites must use HTTPS.

## Roadmap
- Razorpay test-mode payments (the order model already has the fields)
- AI shopping assistant that only recommends products from the database
