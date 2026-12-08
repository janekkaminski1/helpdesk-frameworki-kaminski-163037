// Dozwolone wartości pól – wspólne dla bazy danych, walidacji i (w części 2) interfejsu
export const CATEGORIES = ['hardware', 'software', 'network', 'account'];
export const PRIORITIES = ['low', 'medium', 'high', 'critical'];
export const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];

const list = (values) => values.map((v) => `'${v}'`).join(', ');

// Ograniczenia CHECK w bazie to druga linia obrony – nawet gdyby walidacja w API
// została pominięta, baza nie przyjmie niepoprawnej wartości.
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS tickets (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  category    TEXT NOT NULL CHECK (category IN (${list(CATEGORIES)})),
  priority    TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN (${list(PRIORITIES)})),
  status      TEXT NOT NULL DEFAULT 'open' CHECK (status IN (${list(STATUSES)})),
  reporter    TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS comments (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id  INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  author     TEXT NOT NULL,
  content    TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_comments_ticket_id ON comments(ticket_id);
`;
