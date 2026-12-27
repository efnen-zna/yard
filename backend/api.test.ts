import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { connect, requests, quotes } from "./db";
import { api } from "./api";
import type { Listing } from "../shared";

const { db, close } = await connect();
after(close);
const http = request(api(db));
const url = "/api/requests";
const sample = {
  title: "Repair a lamp",
  city: "Dubai",
  budget: "125.50",
  category: "Electrical",
} as const;

test("create trims input, preserves fils, and persists zero-quote rows", async () => {
  const created = await http
    .post(url)
    .send({ ...sample, city: " Dubai " })
    .expect(201);
  const list = await http.get(url).expect(200);
  assert.ok(Date.parse(created.body.createdAt));
  assert.deepEqual(
    list.body.find((r: Listing) => r.id === created.body.id),
    {
      ...sample,
      id: created.body.id,
      createdAt: created.body.createdAt,
      quoteCount: 0,
      amounts: [],
    },
  );
});

test("category filter excludes unrelated rows, counting and sorting quotes numerically", async () => {
  const [ac] = await db
    .insert(requests)
    .values([
      { ...sample, category: "AC maintenance", title: "Clean the ducts" },
      { ...sample, category: "Plumbing", title: "Repair a tap" },
    ])
    .returning();
  await db
    .insert(quotes)
    .values(
      ["102.30", "99.00", "102.30"].map((amount) => ({
        requestId: ac.id,
        amount,
      })),
    );
  const result = await http
    .get(url)
    .query({ category: "AC maintenance" })
    .expect(200);
  assert.equal(result.body.length, 1);
  assert.equal(result.body[0].quoteCount, 3);
  assert.deepEqual(result.body[0].amounts, ["99.00", "102.30", "102.30"]);
});

test("invalid input receives field errors and never inserts a row", async () => {
  const before = await db.select().from(requests);
  for (const change of [
    { budget: 0 },
    { budget: -1 },
    { budget: "1.111" },
    { budget: 100000000 },
    { budget: "1e3" },
    { title: "  " },
    { category: "unknown" },
    { city: "123" },
    { city: "" },
  ]) {
    const res = await http
      .post(url)
      .send({ ...sample, ...change })
      .expect(400);
    assert.ok(res.body.fields[Object.keys(change)[0]]);
  }
  await http
    .post(url)
    .send({ ...sample, quoteCount: 3 })
    .expect(400);
  assert.equal((await db.select().from(requests)).length, before.length);
});

test("unknown and repeated categories fail clearly", async () => {
  await http.get(url + "?category=no").expect(400);
  await http.get(url + "?category=Cleaning&category=Moving").expect(400);
});

test("malformed, oversized and non-JSON bodies have distinct errors", async () => {
  await http.post(url).type("json").send("{").expect(400);
  await http
    .post(url)
    .send({ ...sample, title: "A".repeat(9000) })
    .expect(413);
  await http.post(url).type("text").send("test").expect(415);
});

test("numeric budgets are normalized and Arabic input is supported", async () => {
  const result = await http
    .post(url)
    .send({ ...sample, title: "تنظيف منزل", city: "دبي", budget: 0.01 })
    .expect(201);
  assert.equal(result.body.budget, "0.01");
});
