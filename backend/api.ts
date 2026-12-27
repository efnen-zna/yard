import express from "express";
import { count, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { requestSchema, fieldErrors } from "../shared";
import { requests, quotes, type Database } from "./db";

export function api(db: Database) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "8kb" }));
  app.get("/api/requests", async (req, res) => {
    const filter = requestSchema.shape.category
      .optional()
      .safeParse(req.query.category);
    if (!filter.success)
      return res.status(400).json({ error: "Choose a valid category." });
    // Count a non-null quote key, never COUNT(*). An unmatched left join
    // should produce zero offers and an empty array in the comparison view.
    const rows = await db
      .select({
        ...getTableColumns(requests),
        quoteCount: count(quotes.id),
        amounts: sql<
          string[]
        >`coalesce(json_agg(${quotes.amount}::text order by ${quotes.amount})
        filter (where ${quotes.id} is not null), '[]'::json)`,
      })
      .from(requests)
      .leftJoin(quotes, eq(requests.id, quotes.requestId))
      .where(filter.data ? eq(requests.category, filter.data) : undefined)
      .groupBy(requests.id)
      .orderBy(desc(requests.createdAt), desc(requests.id));
    res.set("Cache-Control", "no-store").json(rows);
  });
  app.post("/api/requests", async (req, res) => {
    if (!req.is("application/json"))
      return res.status(415).json({ error: "Send a JSON request body." });
    const input = requestSchema.safeParse(req.body);
    if (!input.success)
      return res.status(400).json({
        error: "Check the four required request fields.",
        fields: fieldErrors(input.error),
      });
    const [row] = await db.insert(requests).values(input.data).returning();
    res.status(201).json({ ...row, quoteCount: 0, amounts: [] });
  });
  const handle: express.ErrorRequestHandler = (err, _req, res, _next) => {
    if (err.status === 400 || err.status === 413)
      return res.status(err.status).json({
        error:
          err.status === 413 ? "The request is too large." : "Invalid JSON.",
      });
    console.error(err);
    res
      .status(500)
      .json({ error: "Unable to process your request. Try again." });
  };
  app.use(handle);
  return app;
}
