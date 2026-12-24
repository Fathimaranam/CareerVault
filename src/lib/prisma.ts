import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Use this only in server code. It must never be imported by a Client Component.

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local.");
  }

  const adapter = new PrismaPg({
    connectionString,
    // Neon pauses an idle database, so allow time for it to wake up.
    connectionTimeoutMillis: 15_000,
  });

  return new PrismaClient({ adapter });
}

// In development, Next.js reloads changed files. Without this, each reload
// would open new database connections. Keeping the client on globalThis, which
// survives reloads, means there is only ever one.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
