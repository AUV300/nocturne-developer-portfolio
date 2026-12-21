import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
import { createApp } from "./app.js";
import { PgWorkItemRepository } from "./repository.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL to a PostgreSQL connection string");

const pool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 5000 });
const schemaPath = new URL("./schema.sql", import.meta.url);
const schema = await readFile(fileURLToPath(schemaPath), "utf8");
await pool.query(schema);

const app = createApp(new PgWorkItemRepository(pool));
const port = Number(process.env.PORT ?? 8788);
const server = app.listen(port, "127.0.0.1", () => {
  console.log(`Work Queue API listening on http://127.0.0.1:${port}`);
});

async function shutdown() {
  server.close();
  await pool.end();
}
process.once("SIGINT", () => void shutdown());
process.once("SIGTERM", () => void shutdown());
