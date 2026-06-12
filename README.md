# 🗂️ Product Catalogue

A Next.js admin app for managing product inventory including costs, retail prices, and product options.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **ORM**: Drizzle ORM
- **Database**: PostgreSQL 15
- **Validation**: Zod + React Hook Form

## Getting Started

### 1. Start the database

```bash
docker compose up -d
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

### 3. Install dependencies

```bash
npm install
```

### 4. Generate & run migrations

```bash
npm run db:generate
npm run db:migrate
```

### 5. (Optional) Seed sample data

```bash
npm run db:seed
```

### 6. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/admin`.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run db:generate` | Generate Drizzle migrations from schema |
| `npm run db:migrate` | Apply migrations to the database |
| `npm run db:seed` | Seed database with sample products |
| `npm run db:studio` | Open Drizzle Studio (DB browser) |

## Features

- **Dashboard** — inventory stats (total products, active/draft/inactive counts, stock values)
- **Product List** — search by name/SKU/category, filter by status
- **Create / Edit Products** — full form with Zod validation
- **Product Options** — dynamic option groups (e.g. Size, Color) with per-value price adjustments and stock
- **Delete Products** — with confirmation
- **Margin Display** — automatic margin % calculation from cost vs retail price

## Database Schema

- `products` — core product data (name, SKU, category, cost price, retail price, stock, status)
- `product_options` — named option groups per product
- `product_option_values` — values per option with price adjustment and stock override
