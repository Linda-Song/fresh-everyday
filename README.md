# Fresh Everyday

A grocery retail web app (portfolio project) with online ordering, Click & Collect,
per-store inventory, weekly specials and an admin area.

> This is a fictional portfolio project and is not affiliated with any real retailer.

## Tech stack (planned)
React (Vite) · Node.js + TypeScript (Express) · PostgreSQL (AWS RDS) · Docker · GitHub Actions · AWS

## Run the database locally
```bash
docker compose up -d
docker compose exec db psql -U fresh -d fresh_everyday -c "\dt"
```
Connection string: `postgres://fresh:fresh_dev_password@localhost:5432/fresh_everyday`

Reset everything (re-runs the SQL files): `docker compose down -v && docker compose up -d`

## Project layout
- `server/migrations/` – SQL schema (`001_init.sql`) and sample data (`002_seed.sql`)
- `docs/ERD.md` – database diagram and design decisions
- `docs/example_queries.sql` – reference SQL (ordering transaction, reports)
