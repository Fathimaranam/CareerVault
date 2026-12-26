# -CareerVault
AI-powered career management and resume optimization platform

## Status

In development. Done so far:

- Project foundation: layout, navigation and placeholder pages.
- Database: the Prisma schema for accounts, the Career Profile and the Certificate Vault is created and applied to the Neon `dev` branch.
- Login on the server: registration, email verification, login, logout, password reset and attempt limits.
- Login pages: registration, login, email verification, forgotten password and password reset, with shared form components.
- Private pages: every section needs a login, and users can log out.
- Certificate Vault: upload, list, search, filters, preview, download, editing, deletion, collections and ZIP download.

Still under development: Google sign-in, the Career Profile, Resume Studio, Job Description Analyzer and Application Tracker. Their pages are placeholders.

## Run the app

You need Node.js 24, or version 22 from 22.13. The project is tested with 24.19.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Press Ctrl+C in the terminal to stop the app.

The app needs some settings: copy `.env.example` to `.env.local`, fill in your two Neon connection strings, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`, and run `npm run db:check`. Never commit `.env.local`.

Keep `sslmode=verify-full` and `channel_binding=require` in both connection strings. `.env.example` explains why.

The login pages start at http://localhost:3000/login. Without `RESEND_API_KEY`, `npm run dev` prints each email with its link in the terminal instead of sending it.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the app for development and updates as you edit. |
| `npm run lint` | Checks the code for common mistakes. |
| `npm test` | Runs the automated tests on a temporary database inside the test process. Never uses Neon. |
| `npm run test:app` | Builds the app, starts it with a temporary database and tests page protection, logout, certificates and collections. Never uses Neon. |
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
| Better Auth (login) | 1.7.32 |
| Resend (email, through its HTTP API) | |
| Backblaze B2 (private file storage, through its S3 interface) | |
| aws4fetch (signs requests and download links for file storage) | 1.0.20 |
| PGlite (test database) | 0.6.4 |

Prisma is kept on version 7 because Better Auth does not support version 8 yet.

Certificate files can be PDF, JPG, JPEG or PNG, up to 4 MB each. They are checked on the server and kept in a private bucket. Deleting a file removes every version that B2 keeps of it. One ZIP download can hold up to 100 files and 100 MB in total. Both limits are set in `src/config/certificate-files.ts`. The storage settings are described in `.env.example`.

Confirmed but not built yet: the Claude API for AI features. Other services are not confirmed yet.

## Folder structure

| Folder | Contents |
|---|---|
| `src/app/` | Pages and layouts. Folder names become URLs. |
| `src/components/` | Reusable interface parts. |
| `src/config/` | Shared settings, such as the navigation list. |
| `src/lib/` | Shared code without its own interface, such as the database client, login rules and form checks. |
| `prisma/` | Database schema. |
| `tests/` | Automated tests. |
| `scripts/` | Command-line helpers. |
| `docs/` | Requirements, design and testing documents. |
