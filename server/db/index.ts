import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
import { config } from 'dotenv';

// Load environment variables from .env file
config();

// Use production PostgreSQL database
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL environment variable is required');
}

// PostgreSQL configuration
const pool = new Pool({
  connectionString: databaseUrl,
});

const db = drizzle(pool, { schema });

// Export the PostgreSQL schema
export const dbSchema = schema;
export { db };
