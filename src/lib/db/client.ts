import { neon, neonConfig } from "@neondatabase/serverless";

// A database on this computer is reached through the small proxy in scripts/local-db.mjs.
const LOCAL = /@(localhost|127\.0\.0\.1)[:/]/;

export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  if (LOCAL.test(url)) neonConfig.fetchEndpoint = `http://127.0.0.1:${process.env.LOCAL_DB_PROXY_PORT ?? 4444}/sql`;
  return (await neon(url).query(text, params)) as T[];
}

export async function queryOne<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T | null> {
  return (await query<T>(text, params))[0] ?? null;
}
