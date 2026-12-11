# Fresh Everyday

A farm-to-customer marketplace for New South Wales. Customers browse farms on a map,
filter by produce (apples, peaches, cherries, eggs, honey...), add items to a cart and
place an order. Admins manage products and stock.

**Live demo:** http://52.62.249.83 (hosted on AWS EC2; may be offline outside job-search periods)

> This is a portfolio project. The farms and products are sample data.

## Screenshots

| Home (farm list + map) | Farm page |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Farm](docs/screenshots/farm.png) |

| Cart | My orders |
|---|---|
| ![Cart](docs/screenshots/cart.png) | ![Orders](docs/screenshots/orders.png) |

| Admin |
|---|
| ![Admin](docs/screenshots/admin.png) |

### Mobile

The header, filters and farm page adapt to phone screens.

| Home | Farm page |
|---|---|
| <img src="docs/screenshots/mobile-home.png" width="260" alt="Mobile home"> | <img src="docs/screenshots/mobile-farm.png" width="260" alt="Mobile farm page"> |

## Features

- Browse 15 NSW farms on a Leaflet map and in a list, with produce filter chips and search
- Register and log in (passwords hashed with bcrypt, sessions with JWT)
- Farm page with products, prices and live stock; cart limited to available stock
- Place an order and see it under "My orders"
- Admin area: add products, edit products, set stock per farm
- Admin routes are protected on the server (not only hidden in the UI)

## Tech stack

| Layer | Technology |
|---|---|
| Client | React 19, TypeScript, Vite, Tailwind CSS v4, react-router, Leaflet |
| Server | Node.js, Express 5, TypeScript, JWT, bcryptjs |
| Database | PostgreSQL 16 |
| Run and deploy | Docker Compose (db + server + client/nginx), AWS EC2 |

## Architecture

```
Browser ──> nginx (client container, port 80)
              ├─ serves the React build
              └─ /api/*  ──>  Express server (port 3000, internal only)
                                  └──> PostgreSQL (port 5432, localhost only)
```

Only port 80 is public. The database is bound to `127.0.0.1` and the API is reachable
only through nginx. Secrets are read from `.env` and are never committed.

## Design decisions

- **Stock is safe under concurrent orders.** An order runs in one database transaction.
  It locks the stock rows with `SELECT ... FOR UPDATE`, checks the quantities, writes the
  order and lowers the stock. Rows are locked in product-id order so two orders cannot
  deadlock.
- **Money is stored as integer cents** to avoid floating-point errors.
- **Prices are read on the server** at order time (including any running promotion).
  The client never sends a price.
- **Two checkpoints for auth:** `requireAuth` (valid token) and `requireAdmin`
  (role is `admin`), applied where the routers are mounted.
- **Migrations run automatically** the first time the database volume is created.

## Run locally

Requirements: Docker Desktop.

```bash
cp .env.example .env        # then set POSTGRES_PASSWORD and JWT_SECRET
docker compose up -d --build
```

Open http://localhost. To reset the database (this deletes all data):

```bash
docker compose down -v && docker compose up -d --build
```

Development without Docker for the app code (database still in Docker):

```bash
docker compose up -d db
cd server && npm install && npm run dev      # API on :3000
cd client && npm install && npm run dev      # Vite on :5173
```

## Concurrency test

`server/scripts/concurrency-test.mjs` sends 20 orders at the same time for a product
that has only 5 in stock.

```bash
ADMIN_EMAIL=... ADMIN_PASSWORD=... node server/scripts/concurrency-test.mjs
```

Result (local run):

```
sending 20 orders at once...
status counts: { '201': 5, '409': 15 }
PASS: exactly 5 orders succeeded
example rejection: 409 { error: 'Not enough stock for product 9' }
```

Exactly 5 orders succeeded and 15 were rejected, so stock never went below zero.

## Deploy (AWS EC2)

```bash
ssh -i <key>.pem ubuntu@<server-ip>
cd ~/fresh-everyday
git pull
docker compose up -d --build
```

Database data lives in the `pgdata` Docker volume, so redeploying does not erase it.
The `.env` file stays on the server.

## Project layout

- `client/` – React app (`src/pages`, `src/components`, `src/context`, `nginx.conf`)
- `server/src/` – Express app (`routes/`, `middleware/`, `db.ts`)
- `server/migrations/` – SQL schema and sample data (run in order)
- `server/scripts/` – concurrency test
- `docs/` – database notes (`ERD.md`), example SQL, screenshots
- `docker-compose.yml` – db + server + client

## Roadmap

Photo upload to S3, managed database (RDS), CI/CD with GitHub Actions, HTTPS with a domain.
