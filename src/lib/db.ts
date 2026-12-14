import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Falta configurar DATABASE_URL en el entorno de la aplicación.");
}

type GlobalWithPostgresPool = typeof globalThis & {
  postgresPool?: Pool;
};

const globalForPostgres = globalThis as GlobalWithPostgresPool;

export const dbPool =
  globalForPostgres.postgresPool ??
  new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 5000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPostgres.postgresPool = dbPool;
}
