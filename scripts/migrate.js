import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Client } = pg;

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) throw new Error("DATABASE_URL missing");

const migrationsDir = path.resolve("migrations");
const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith(".sql")).sort();

const client = new Client({ connectionString: dbUrl });
await client.connect();

await client.query("begin");
try {
  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    await client.query(sql);
    console.log("applied", file);
  }
  await client.query("commit");
} catch (e) {
  await client.query("rollback");
  console.error(e);
  process.exit(1);
} finally {
  await client.end();
}
