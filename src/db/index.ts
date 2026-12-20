import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * The connection string is resolved at query time, never at import time.
 * `next build` imports every route module to collect page data, so throwing
 * here at module scope made production builds fail on any build machine that
 * did not define DATABASE_URL (Vercel build containers, CI, etc.).
 */
function resolveDatabaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.POSTGRES_PRISMA_URL ??
    undefined
  );
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaNextJsPostgresqlDb?: NodePgDatabase;
};

export function getPool(): Pool {
  const connectionString = resolveDatabaseUrl();

  if (!connectionString) {
    throw new Error("DATABASE_URL is required");
  }

  globalForDb.__arenaNextJsPostgresqlPool ??= new Pool({ connectionString });

  return globalForDb.__arenaNextJsPostgresqlPool;
}

export function getDb(): NodePgDatabase {
  globalForDb.__arenaNextJsPostgresqlDb ??= drizzle(getPool());

  return globalForDb.__arenaNextJsPostgresqlDb;
}
