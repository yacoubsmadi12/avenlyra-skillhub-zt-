import fs from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";
import { ENV } from "./_core/env";

async function migrate() {
  if (!ENV.databaseUrl) throw new Error("DATABASE_URL is required");
  const connection = await mysql.createConnection({ uri: ENV.databaseUrl, multipleStatements: true });
  try {
    const baseSql = await fs.readFile(path.resolve("drizzle/0000_skillhub_mysql.sql"), "utf8");
    await connection.query(baseSql);
    await connection.query("CREATE TABLE IF NOT EXISTS skillhub_schema_migrations (name varchar(120) PRIMARY KEY, applied_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP)");
    const [rows] = await connection.query("SELECT name FROM skillhub_schema_migrations WHERE name = '0001_skillhub_admin_features'");
    if (!(rows as Array<{ name: string }>).length) {
      const featureSql = await fs.readFile(path.resolve("drizzle/0001_skillhub_admin_features.sql"), "utf8");
      await connection.query(featureSql);
      await connection.query("INSERT INTO skillhub_schema_migrations (name) VALUES ('0001_skillhub_admin_features')");
    }
    const [mediaRows] = await connection.query("SELECT name FROM skillhub_schema_migrations WHERE name = '0002_skillhub_video_comments'");
    if (!(mediaRows as Array<{ name: string }>).length) {
      const mediaSql = await fs.readFile(path.resolve("drizzle/0002_skillhub_video_comments.sql"), "utf8");
      await connection.query(mediaSql);
      await connection.query("INSERT INTO skillhub_schema_migrations (name) VALUES ('0002_skillhub_video_comments')");
    }
    console.log("MySQL migration complete: SkillHub tables, media, and comments are ready.");
  } finally {
    await connection.end();
  }
}

migrate().catch(error => { console.error(error); process.exitCode = 1; });
