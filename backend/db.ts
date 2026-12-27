import { PGlite } from "@electric-sql/pglite";
import { drizzle as local } from "drizzle-orm/pglite";
import { drizzle as hosted } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { sql } from "drizzle-orm";
import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  timestamp,
} from "drizzle-orm/pg-core";
import type { Category } from "../shared";
import { samples } from "./seed";

export const requests = pgTable("requests", {
  id: serial().primaryKey(),
  title: text().notNull(),
  category: text().$type<Category>().notNull(),
  budget: numeric({ precision: 10, scale: 2 }).notNull(),
  city: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
export const quotes = pgTable("quotes", {
  id: serial().primaryKey(),
  requestId: integer("request_id")
    .notNull()
    .references(() => requests.id),
  amount: numeric({ precision: 10, scale: 2 }).notNull(),
});

function driver(url?: string, directory?: string) {
  if (url) {
    const client = postgres(url, { max: 5, prepare: false });
    return { db: hosted(client), close: () => client.end() };
  }
  const client = new PGlite(directory);
  return { db: local(client), close: () => client.close() };
}
export type Database = ReturnType<typeof driver>["db"];

export async function connect(
  options: { url?: string; directory?: string; seed?: boolean } = {},
) {
  const connection = driver(options.url, options.directory);
  try {
    await connection.db.transaction(async (tx) => {
      // Serialize initialization so two app starts cannot duplicate the samples.
      await tx.execute(sql`SELECT pg_advisory_xact_lock(821379)`);
      await tx.execute(sql`CREATE TABLE IF NOT EXISTS requests (
        id serial PRIMARY KEY, title text NOT NULL, category text NOT NULL,
        budget numeric(10,2) NOT NULL CHECK (budget>0), city text NOT NULL)`);
      await tx.execute(sql`ALTER TABLE requests ADD COLUMN IF NOT EXISTS created_at
        timestamptz NOT NULL DEFAULT now()`);
      await tx.execute(sql`CREATE TABLE IF NOT EXISTS quotes (
        id serial PRIMARY KEY, request_id integer NOT NULL REFERENCES requests(id),
        amount numeric(10,2) NOT NULL CHECK (amount>0))`);
      await tx.execute(
        sql`CREATE INDEX IF NOT EXISTS quotes_request ON quotes(request_id)`,
      );
      if (
        !options.seed ||
        (await tx.select({ id: requests.id }).from(requests).limit(1)).length
      )
        return;
      for (const { minutesAgo, offers, ...row } of [...samples].reverse()) {
        const [{ id }] = await tx
          .insert(requests)
          .values({
            ...row,
            createdAt: new Date(Date.now() - minutesAgo * 60000),
          })
          .returning();
        if (offers.length)
          await tx
            .insert(quotes)
            .values(
              offers.map((amount) => ({
                requestId: id,
                amount: String(amount),
              })),
            );
      }
    });
    return connection;
  } catch (error) {
    await connection.close();
    throw error;
  }
}
