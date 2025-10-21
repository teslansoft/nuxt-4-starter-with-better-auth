import type { Config } from 'drizzle-kit';

const databaseUrl = process.env.DATABASE_URL

export default {
  schema: './server/db/schema.ts',
  out: './server/db/migrations',
  dialect: 'postgresql',
  dbCredentials: 
    { 
        url: databaseUrl,
    },
} satisfies Config;
