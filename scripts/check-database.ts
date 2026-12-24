import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Checks both database connections with a harmless query. Run: npm run db:check
// It never prints connection strings or full error messages, because those can
// contain the host, user name or password.

function parseUrl(name: string): URL | null {
  const value = process.env[name];

  if (!value) {
    console.error(`[FAIL] ${name} is not set. Add it to .env.local.`);
    return null;
  }

  try {
    const url = new URL(value);
    if (["postgres:", "postgresql:"].includes(url.protocol)) return url;
  } catch {
    // Not a URL at all: handled by the message below.
  }

  console.error(`[FAIL] ${name} is not a valid postgresql:// address.`);
  return null;
}

// Returns only a short error code or category, which is safe to print.
function describeError(error: unknown): string {
  const details = error as {
    code?: string;
    meta?: { driverAdapterError?: { cause?: { kind?: string } } };
  };
  const kind = details?.meta?.driverAdapterError?.cause?.kind;

  return [details?.code, kind].filter(Boolean).join(", ") || "unknown error";
}

async function testConnection(name: string, check: () => Promise<unknown>) {
  try {
    await check();
    console.log(`[OK]   ${name} connected and answered a test query.`);
    return true;
  } catch (error) {
    console.error(`[FAIL] ${name} could not connect (${describeError(error)}).`);
    return false;
  }
}

async function main() {
  const pooled = parseUrl("DATABASE_URL");
  const direct = parseUrl("DIRECT_URL");

  if (!pooled || !direct) return false;

  if (!pooled.hostname.includes("-pooler")) {
    console.warn("[WARN] DATABASE_URL should be Neon's pooled address.");
  }
  if (direct.hostname.includes("-pooler")) {
    console.warn("[WARN] DIRECT_URL should be Neon's direct address.");
  }
  if (
    pooled.hostname.replace("-pooler", "") !==
      direct.hostname.replace("-pooler", "") ||
    pooled.pathname !== direct.pathname
  ) {
    console.warn("[WARN] The two addresses point to different databases.");
  }

  // Imported here so that a missing variable is reported above first.
  // This is the same client that the application uses.
  const { prisma } = await import("@/lib/prisma");
  const directClient = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: direct.href,
      connectionTimeoutMillis: 15_000,
    }),
  });

  const pooledOk = await testConnection(
    "DATABASE_URL (pooled)",
    () => prisma.$queryRaw`SELECT 1`,
  );
  const directOk = await testConnection(
    "DIRECT_URL (direct)",
    () => directClient.$queryRaw`SELECT 1`,
  );

  await Promise.all([prisma.$disconnect(), directClient.$disconnect()]);
  return pooledOk && directOk;
}

main()
  .then((ok) => {
    process.exitCode = ok ? 0 : 1;
  })
  .catch((error) => {
    console.error(`[FAIL] The check stopped early (${describeError(error)}).`);
    process.exitCode = 1;
  });
