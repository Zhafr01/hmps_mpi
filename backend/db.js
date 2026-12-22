import "./env.js";
import pg from "pg";

const { Pool, Client } = pg;

const pooledConnectionString = process.env.DATABASE_URL;
const directConnectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!pooledConnectionString) {
  throw new Error(
    "DATABASE_URL is not set. Run `neon deploy` or set DATABASE_URL in backend/.env."
  );
}

function buildSslConfig(connectionString) {
  if (process.env.DB_SSL === "false") {
    return false;
  }

  const isLocalHost =
    /(localhost|127\.0\.0\.1|host\.containers\.internal)/i.test(
      connectionString
    );

  if (isLocalHost && process.env.DB_SSL !== "true") {
    return false;
  }

  if (process.env.DB_SSL_REJECT_UNAUTHORIZED === "false") {
    return { rejectUnauthorized: false };
  }

  return true;
}

// Pooled connection (DATABASE_URL with -pooler on Neon) for application query traffic
export const pool = new Pool({
  connectionString: pooledConnectionString,
  ssl: buildSslConfig(pooledConnectionString),
  max: 10,
  idleTimeoutMillis: 20_000,
  connectionTimeoutMillis: 15_000,
});

// Prevent unhandled error crashes when Neon compute suspends idle connections (scale-to-zero)
pool.on("error", (err) => {
  console.error("Idle PostgreSQL pool client error:", err.message);
});

// Direct unpooled connection (DATABASE_URL_UNPOOLED on Neon) for schema DDL / migrations
export async function runDirectMigration(sql) {
  const client = new Client({
    connectionString: directConnectionString,
    ssl: buildSslConfig(directConnectionString),
    connectionTimeoutMillis: 15_000,
  });

  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

export const dbConnectionInfo = {
  usesDedicatedDirectUrl: Boolean(process.env.DATABASE_URL_UNPOOLED),
  neonBranch: process.env.NEON_BRANCH || null,
};
