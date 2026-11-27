import fs from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";
import { ENV } from "./_core/env";

async function migrate() {
  if (!ENV.databaseUrl) throw new Error("DATABASE_URL is required");
  const sql = await fs.readFile(path.resolve("drizzle/0000_skillhub_mysql.sql"), "utf8");
  const connection = await mysql.createConnection({ uri: ENV.databaseUrl, multipleStatements: true });
  try {
    await connection.query(sql);
    console.log("MySQL migration complete: SkillHub tables are ready.");
  } finally {
    await connection.end();
  }
}

migrate().catch(error => { console.error(error); process.exitCode = 1; });
