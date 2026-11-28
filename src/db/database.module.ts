import { PGlite } from "@electric-sql/pglite";
import { Global, Logger, Module, OnModuleDestroy } from "@nestjs/common";
import { drizzle as drizzlePg, NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite, PgliteDatabase } from "drizzle-orm/pglite";
import { Pool } from "pg";
import { env } from "@/common/config/env";
import * as schema from "./schema";

export const DRIZZLE_DB = Symbol("DRIZZLE_DB");

export type DrizzleDatabase = NodePgDatabase<typeof schema> | PgliteDatabase<typeof schema>;

const INIT_SQL = `
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('USER', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  nickname VARCHAR(100) NOT NULL,
  role user_role NOT NULL DEFAULT 'USER',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

@Global()
@Module({
  providers: [
    {
      provide: DRIZZLE_DB,
      useFactory: async (): Promise<DrizzleDatabase> => {
        const logger = new Logger("DatabaseModule");

        if (env.DATABASE_URL) {
          logger.log("Connecting to PostgreSQL via DATABASE_URL...");
          const pool = new Pool({ connectionString: env.DATABASE_URL });
          await pool.query(INIT_SQL);
          return drizzlePg(pool, { schema });
        }

        logger.log(
          "No DATABASE_URL set — booting embedded in-memory PostgreSQL (PGlite) for zero-config local/test development.",
        );
        const client = new PGlite();
        await client.exec(INIT_SQL);
        return drizzlePglite(client, { schema });
      },
    },
  ],
  exports: [DRIZZLE_DB],
})
export class DatabaseModule implements OnModuleDestroy {
  async onModuleDestroy() {
    // Cleanup handled by process / pool lifecycle
  }
}
