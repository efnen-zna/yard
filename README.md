# Yard · Request a Quote

A small UAE service board built with Next.js, TypeScript, Express and PostgreSQL. Browse sample requests, compare quote amounts against a budget, or post a new request. No account or external credentials are needed for the local demo.

## Run locally

Use Node.js 24 with npm. In the directory containing `package.json`, run

```sh
npm ci
npm run dev
```

Wait for both **API ready on port 4000** and **Ready**, then open [http://127.0.0.1:3000](http://127.0.0.1:3000). Both servers run in one terminal. Stop them with Ctrl+C. If either port is in use, stop any earlier copy first.

For a production build run `npm run build`, then `npm start`.

### A 60-second review

1. Choose **AC maintenance** and open **Service two split AC units**. Its three sample offers include two below the AED 450 budget and one above it.
2. Save the request, press Escape, and open **Saved**. Bookmarks stay in this browser on this origin.
3. Use **Post a request**. Try “Install a reading light”, Electrical, Dubai and a negative budget. Change it to `250.25` and submit. The board returns to newest first with all filters cleared.
4. Refresh and select Electrical. The new request should still have zero quotes. Search, change cities or sort by budget. On narrow screens the category buttons become a select menu.

## Verification

| Command | What it checks |
| --- | --- |
| `npm run check` | TypeScript across the frontend, backend and tests |
| `npm test` | Six API integration tests using Node's test runner, Supertest and an isolated PostgreSQL engine |
| `npm run test:e2e` | Production build and six Playwright tests in Chromium |
| `npm run verify` | Type checking, API tests, build and browser tests |

Before browser tests, stop any running copy and run `npx playwright install chromium` once. The suite starts its own two servers using in-memory data. It exercises filtering, bookmark persistence, keyboard focus, mobile form validation, posting, failure recovery, viewport widths from 320 to 1440 pixels, and automated accessibility checks on the board and form. Automated checks cover only a subset of accessibility requirements.

## API

Next.js forwards `/api/*` to Express at `127.0.0.1:4000`. The browser uses same-origin requests.

| Method | Route | Result |
| --- | --- | --- |
| GET | `/api/requests` | Newest first, with quote counts and amounts sorted lowest first |
| GET | `/api/requests?category=AC%20maintenance` | Exact category filter applied in SQL |
| POST | `/api/requests` | JSON input, HTTP 201 and the new row |

Example POST body, sent with `Content-Type: application/json`

```json
{
  "title": "Install a reading light",
  "category": "Electrical",
  "city": "Dubai",
  "budget": "250.25"
}
```

The response also contains `id`, `createdAt`, `quoteCount` and `amounts`. Prices are returned as decimal strings. The budget must be AED 0.01 through 99,999,999.99, with up to two decimal places. Categories are AC maintenance, Cleaning, Moving, Painting, Plumbing and Electrical. The shared Zod schema trims fields and reports validation errors next to inputs. Express independently checks every write. Invalid inputs return 400, oversized bodies 413 and unsupported content types 415.

## Code and data

- `app/page.tsx` controls the board and filters. `app/board.tsx` renders results. `app/panels.tsx` handles the form, help and quote comparison.
- `app/use-board.ts` cancels stale category requests and manages local bookmarks. Search, city and sorting operate on the selected category in memory for this small dataset.
- `shared.ts` defines types, categories and the validation schema shared with Express.
- `backend/api.ts` exposes list and create operations. `backend/db.ts` defines the Drizzle ORM tables and initializes them transactionally. `backend/seed.ts` contains fictional examples.
- One request can have many quotes. The foreign key is `quotes.request_id → requests.id`. A left join retains requests without offers. Counting `quotes.id` skips null join rows. Grouping by request ID returns one row per request in a single query. Money uses `numeric(10,2)`.

### Database options and hosting

By default, PGlite runs an embedded PostgreSQL engine in the API process. The first start adds twelve sample requests to an empty database. Local data persists in `.data/`, excluded from Git. Only run one server per local data directory.

For a standalone PostgreSQL server, set `DATABASE_URL` in the environment or a private root `.env` before starting. Use an empty, dedicated demo database whose role can create and alter tables. The server initializes the schema automatically. Never commit credentials.

For an optional hosted demo, use a Node host that supports two long-running processes in one service. Set `DATABASE_URL` to persistent PostgreSQL. Build with `npm ci && npm run build` and run `npm run start:hosted`. The public Next.js listener uses the host's `PORT` (default 3000). Keep the internal Express port 4000 free. Use HTTPS at the host. A static file host cannot run this API.

### Scope

This is a skills assessment with sample data. There is no account system, provider contact or quote submission. New requests have no quotes until rows exist in the quotes table. Before public production use, add authorization, abuse controls, database migrations, pagination and a policy for quote visibility.

### AI disclosure

ChatGPT was used to develop the UI and illustration, generate and refine the application code, create sample data, implement and run tests, troubleshoot issues and write documentation. The sample prices do not represent real offers.
