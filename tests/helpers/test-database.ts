import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Starts an empty PostgreSQL inside this process (PGlite) and applies the real
// migration files. It never reads .env.local, so tests cannot reach Neon.

const MIGRATIONS = path.join(process.cwd(), "prisma", "migrations");

export async function startTestDatabase({ maxConnections = 1 } = {}) {
  const database = await PGlite.create();

  const entries = await readdir(MIGRATIONS, { withFileTypes: true });
  const folders = entries.filter((entry) => entry.isDirectory());
  for (const name of folders.map((folder) => folder.name).sort()) {
    const file = path.join(MIGRATIONS, name, "migration.sql");
    await database.exec(await readFile(file, "utf8"));
  }

  // Port 0 means any free port on this computer.
  const server = new PGLiteSocketServer({
    db: database,
    host: "127.0.0.1",
    port: 0,
    maxConnections,
  });
  await server.start();

  const url = `postgresql://postgres:postgres@${server.getServerConn()}/postgres`;
  const prisma = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: url,
      max: 1, // PGlite runs one query at a time.
    }),
  });

  return {
    prisma,
    /** For a test that starts the whole application. */
    url,
    async clear() {
      await prisma.$executeRaw`TRUNCATE "user", "verification", "rateLimit" CASCADE`;
    },
    async stop() {
      await prisma.$disconnect();
      await server.stop();
      await database.close();
    },
  };
}
