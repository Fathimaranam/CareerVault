# -CareerVault
AI-powered career management and resume optimization platform

## Status

Phase 1: project foundation. The app has a layout, navigation and placeholder pages. Login, the database and AI features are not built yet.

## Run the app

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Press Ctrl+C in the terminal to stop the app.

No environment variables are needed yet. When they are, copy `.env.example` to `.env.local` and put the real values there. Never commit `.env.local`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the app for development and updates as you edit. |
| `npm run lint` | Checks the code for common mistakes. |
| `npm run build` | Checks types and creates the production version. |
| `npm start` | Runs the production version after a build. |

## Confirmed technology

| Technology | Version |
|---|---|
| Next.js (App Router) | 16.5.3 |
| React | 19.3.1 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.3 |
| ESLint | 10.17.0 |

The database, authentication, file storage, AI and other services are not confirmed yet.

## Folder structure

| Folder | Contents |
|---|---|
| `src/app/` | Pages and layouts. Folder names become URLs. |
| `src/components/` | Reusable interface parts. |
| `src/config/` | Shared settings, such as the navigation list. |
| `docs/` | Requirements and design documents. |
