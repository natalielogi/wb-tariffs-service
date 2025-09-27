import type { Knex } from "knex";
import "dotenv/config";
import path from "node:path";
import fs from "node:fs";

const distMigrations = path.resolve("dist/src/migrations");
const srcMigrations = path.resolve("src/migrations");
const isProd = fs.existsSync(distMigrations); 

const config: Knex.Config = {
  client: "pg",
  connection: {
    host: process.env.POSTGRES_HOST || "localhost",
    port: +(process.env.POSTGRES_PORT || 5432),
    user: process.env.POSTGRES_USER || "postgres",
    password: process.env.POSTGRES_PASSWORD || "postgres",
    database: process.env.POSTGRES_DB || "postgres",
  },
  migrations: {
    tableName: "knex_migrations",
    directory: isProd ? distMigrations : srcMigrations,
    extension: isProd ? "js" : "ts",
  },
};

export default config;
