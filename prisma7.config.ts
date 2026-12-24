import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Settings for Prisma commands such as `prisma generate` and `prisma migrate`.
// Prisma does not read .env.local by itself, so it is loaded here. On a hosting
// service the file does not exist and the variables are already set.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Prisma commands use the direct connection, because schema changes may
    // not work through Neon's connection pooler.
    url: process.env.DIRECT_URL,
  },
});
