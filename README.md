# BuddyBurn

BuddyBurn is a responsive wellness tracker for food intake, exercise, goals, and pet body-shape evolution.

## Stack

- Next.js (App Router)
- TypeScript
- Prisma ORM
- MySQL

## Local setup

1. Install dependencies

```bash
npm install
```

2. Create `.env` from `.env.example` and update your MySQL connection

```bash
cp .env.example .env
```

3. Generate Prisma client and migrate

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
```

4. Seed default pets

```bash
npm run prisma:seed
```

5. Start dev server

```bash
npm run dev
```

## Routes

- `/auth` register/login
- `/onboarding` profile + BMR/TDEE
- `/pet-select` choose salamander / frog / frilled lizard
- `/dashboard` quick daily log + pet status
- `/goals` create and review goals
- `/history` 30-day logs and weight history

## Database docs

- Mermaid ER diagram: `docs/database-schema.md`
- Raw SQL DDL: `sql/schema.sql`
# BuddyBurn
