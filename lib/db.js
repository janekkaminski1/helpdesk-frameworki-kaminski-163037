import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { SCHEMA_SQL } from './schema.mjs';

// Ścieżka do pliku bazy pochodzi ze zmiennej środowiskowej (plik .env)
const dbPath = path.resolve(process.env.DATABASE_PATH || './data/helpdesk.db');

function createDb() {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON'); // w SQLite klucze obce trzeba włączyć jawnie
  db.exec(SCHEMA_SQL);
  return db;
}

// W trybie deweloperskim Next.js przeładowuje moduły przy każdej zmianie kodu.
// Trzymamy połączenie w globalThis, żeby nie otwierać bazy wielokrotnie.
const globalForDb = globalThis;
export const db = globalForDb.__helpdeskDb ?? createDb();
if (process.env.NODE_ENV !== 'production') globalForDb.__helpdeskDb = db;
