import { existsSync } from "node:fs";
import { connect } from "./db";
import { api } from "./api";

if (existsSync(".env")) process.loadEnvFile(".env");
const { db, close } = await connect({
  url: process.env.DATABASE_URL,
  directory:
    process.env.DATA_DIR === ":memory:"
      ? undefined
      : process.env.DATA_DIR || "./.data",
  seed: true,
});
const server = api(db).listen(4000, "127.0.0.1", () =>
  console.log("API ready on port 4000"),
);
function shutdown() {
  server.close(async () => {
    await close();
    process.exit(0);
  });
}
process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
