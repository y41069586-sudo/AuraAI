import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { config } from "../config.js";
import { SCHEMA_SQL } from "./schema.js";

function ensureDir(file: string) {
  const dir = path.dirname(file);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

ensureDir(config.db.file);
if (!fs.existsSync(config.uploads.dir)) {
  fs.mkdirSync(config.uploads.dir, { recursive: true });
}

export const db = new Database(config.db.file);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

let initialized = false;
export function initDb() {
  if (initialized) return;
  db.exec(SCHEMA_SQL);
  initialized = true;
}

initDb();
