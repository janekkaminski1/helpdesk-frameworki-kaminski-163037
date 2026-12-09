import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { SCHEMA_SQL } from './schema.mjs';

// Ścieżka do pliku bazy pochodzi ze zmiennej środowiskowej (plik .env)
const dbPath = path.resolve(process.env.DATABASE_PATH || './data/helpdesk.db');

function createDb() {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const connection = new Database(dbPath);
  connection.pragma('busy_timeout = 5000'); // przy zajętej bazie czekaj do 5 s zamiast od razu zgłaszać błąd
  connection.pragma('journal_mode = WAL');
  connection.pragma('foreign_keys = ON'); // w SQLite klucze obce trzeba włączyć jawnie
  connection.exec(SCHEMA_SQL);
  return connection;
}

// Połączenie powstaje dopiero przy pierwszym użyciu (a nie przy imporcie modułu).
// Dzięki temu `next build`, który wczytuje pliki API w kilku procesach naraz, nie dotyka bazy.
// Jedno połączenie trzymamy w globalThis, bo w trybie dev Next.js przeładowuje moduły.
function getDb() {
  globalThis.__helpdeskDb ??= createDb();
  return globalThis.__helpdeskDb;
}

export const db = new Proxy(
  {},
  {
    get(_target, property) {
      const connection = getDb();
      const value = connection[property];
      return typeof value === 'function' ? value.bind(connection) : value;
    },
  }
);