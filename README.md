# -CareerVault
AI-powered career management and resume optimization platform

## Status

In development. Done so far:

- Project foundation: layout, navigation and placeholder pages.
- Database: the Prisma schema for accounts and the Career Profile is created and applied to the Neon `dev` branch.

Still under development: login and all core features, including the Career Vault, Resume Studio, Job Description Analyzer and Application Tracker. Their pages are placeholders.

## Run the app

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Press Ctrl+C in the terminal to stop the app.

The pages run without any settings. To use the database, copy `.env.example` to `.env.local`, put your two Neon connection strings there and run `npm run db:check`. Never commit `.env.local`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the app for development and updates as you edit. |
| `npm run lint` | Checks the code for common mistakes. |
| `npm run build` | Checks types and creates the production version. |
| `npm start` | Runs the production version after a build. |
| `npm run db:check` | Checks both database connections. |
| `npx prisma generate` | Recreates Prisma Client after a schema change. Also runs after `npm install`. |

## Confirmed technology

| Technology | Version |
|---|---|
| Next.js (App Router) | 16.5.3 |
| React | 19.3.1 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.3 |
| ESLint | 10.17.0 |
| PostgreSQL (hosted by Neon) | |
| Prisma ORM | 7.10.1 |

Prisma is kept on version 7 because Better Auth does not support version 8 yet.

Better Auth is the approved login library. It is not installed yet. File storage, AI and other services are not confirmed yet.

## Folder structure

| Folder | Contents |
|---|---|
| `src/app/` | Pages and layouts. Folder names become URLs. |
| `src/components/` | Reusable interface parts. |
| `src/config/` | Shared settings, such as the navigation list. |
| `src/lib/` | Shared server code, such as the database client. |
| `prisma/` | Database schema. |
| `scripts/` | Command-line helpers. |
| `docs/` | Requirements and design documents. |
