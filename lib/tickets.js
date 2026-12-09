import { db } from './db';
import { STATUSES } from './schema.mjs';

// Biała lista kolumn sortowania – wartość z URL nigdy nie trafia bezpośrednio do SQL
const SORT_EXPRESSIONS = {
  created_at: 'created_at',
  updated_at: 'updated_at',
  title: 'title COLLATE NOCASE',
  priority: "CASE priority WHEN 'low' THEN 1 WHEN 'medium' THEN 2 WHEN 'high' THEN 3 ELSE 4 END",
  status:
    "CASE status WHEN 'open' THEN 1 WHEN 'in_progress' THEN 2 WHEN 'resolved' THEN 3 ELSE 4 END",
};

const EDITABLE_FIELDS = ['title', 'description', 'category', 'priority', 'status', 'reporter'];

const now = () => new Date().toISOString();

// ---------- Zgłoszenia ----------

export function listTickets({ status, priority, category, q, sort, order, page, limit }) {
  const where = [];
  const params = {};

  if (status) { where.push('status = @status'); params.status = status; }
  if (priority) { where.push('priority = @priority'); params.priority = priority; }
  if (category) { where.push('category = @category'); params.category = category; }
  if (q) { where.push('(title LIKE @q OR description LIKE @q)'); params.q = `%${q}%`; }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const direction = order === 'asc' ? 'ASC' : 'DESC';

  const countStmt = db.prepare(`SELECT COUNT(*) AS count FROM tickets ${whereSql}`);
  const total = (where.length ? countStmt.get(params) : countStmt.get()).count;

  const data = db
    .prepare(
      `SELECT * FROM tickets ${whereSql}
       ORDER BY ${SORT_EXPRESSIONS[sort]} ${direction}, id ${direction}
       LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit, offset: (page - 1) * limit });

  return {
    data,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export function getTicket(id) {
  return db.prepare('SELECT * FROM tickets WHERE id = ?').get(id) ?? null;
}

export function createTicket(data) {
  const timestamp = now();
  const info = db
    .prepare(
      `INSERT INTO tickets (title, description, category, priority, status, reporter, created_at, updated_at)
       VALUES (@title, @description, @category, @priority, @status, @reporter, @created_at, @updated_at)`
    )
    .run({ ...data, created_at: timestamp, updated_at: timestamp });
  return getTicket(info.lastInsertRowid);
}

// Zwraca zaktualizowane zgłoszenie albo null, jeśli nie istnieje
export function updateTicket(id, data) {
  const keys = Object.keys(data).filter((key) => EDITABLE_FIELDS.includes(key));
  if (keys.length === 0) return getTicket(id);

  const setSql = keys.map((key) => `${key} = @${key}`).join(', ');
  const values = Object.fromEntries(keys.map((key) => [key, data[key]]));

  const info = db
    .prepare(`UPDATE tickets SET ${setSql}, updated_at = @updated_at WHERE id = @id`)
    .run({ ...values, updated_at: now(), id });

  return info.changes > 0 ? getTicket(id) : null;
}

// Komentarze usuwają się razem ze zgłoszeniem (ON DELETE CASCADE)
export function deleteTicket(id) {
  return db.prepare('DELETE FROM tickets WHERE id = ?').run(id).changes > 0;
}

// ---------- Pulpit (używane przez komponent serwerowy app/page.js) ----------

export function getStats() {
  const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const row of db.prepare('SELECT status, COUNT(*) AS count FROM tickets GROUP BY status').all()) {
    byStatus[row.status] = row.count;
  }
  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);
  const criticalActive = db
    .prepare("SELECT COUNT(*) AS count FROM tickets WHERE priority = 'critical' AND status IN ('open', 'in_progress')")
    .get().count;
  return { byStatus, total, criticalActive };
}

// Aktywne zgłoszenia: najpierw najwyższy priorytet, przy równym – najdłużej czekające
export function getQueue(limit = 6) {
  return db
    .prepare(
      `SELECT * FROM tickets WHERE status IN ('open', 'in_progress')
       ORDER BY ${SORT_EXPRESSIONS.priority} DESC, created_at ASC LIMIT ?`
    )
    .all(limit);
}

// ---------- Komentarze ----------

export function listComments(ticketId) {
  return db
    .prepare('SELECT * FROM comments WHERE ticket_id = ? ORDER BY created_at ASC, id ASC')
    .all(ticketId);
}

export function createComment(ticketId, { author, content }) {
  const info = db
    .prepare(
      'INSERT INTO comments (ticket_id, author, content, created_at) VALUES (?, ?, ?, ?)'
    )
    .run(ticketId, author, content, now());
  return db.prepare('SELECT * FROM comments WHERE id = ?').get(info.lastInsertRowid);
}

export function deleteComment(id) {
  return db.prepare('DELETE FROM comments WHERE id = ?').run(id).changes > 0;
}
