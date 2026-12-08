// Wypełnia bazę przykładowymi danymi do demonstracji.
// Użycie: npm run seed            (tylko gdy baza jest pusta)
//         npm run seed -- --force (czyści bazę i wstawia dane od nowa)
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { SCHEMA_SQL } from '../lib/schema.mjs';

const dbPath = path.resolve(process.env.DATABASE_PATH || './data/helpdesk.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('foreign_keys = ON');
db.exec(SCHEMA_SQL);

const force = process.argv.includes('--force');
const count = db.prepare('SELECT COUNT(*) AS count FROM tickets').get().count;

if (count > 0 && !force) {
  console.log(`Baza zawiera już ${count} zgłoszeń – pomijam. Użyj --force, aby wyczyścić.`);
  process.exit(0);
}

const tickets = [
  ['Drukarka na 2. piętrze nie drukuje', 'Drukarka HP przy pokoju 214 pokazuje błąd zacięcia papieru, choć w środku nic nie ma.', 'hardware', 'high', 'open', 'Anna Nowak'],
  ['Brak dostępu do VPN', 'Od rana nie mogę połączyć się z VPN z domu. Klient zwraca błąd uwierzytelniania.', 'network', 'critical', 'in_progress', 'Tomasz Wiśniewski'],
  ['Instalacja pakietu Office', 'Proszę o instalację pakietu Office na nowym laptopie w dziale marketingu.', 'software', 'low', 'open', 'Katarzyna Lewandowska'],
  ['Reset hasła do poczty', 'Hasło do poczty wygasło i nie mogę ustawić nowego przez stronę logowania.', 'account', 'medium', 'resolved', 'Piotr Zieliński'],
  ['Monitor miga po podłączeniu', 'Drugi monitor miga co kilka sekund po podłączeniu przez stację dokującą.', 'hardware', 'medium', 'open', 'Magdalena Wójcik'],
  ['Wolne Wi-Fi w sali konferencyjnej', 'W sali konferencyjnej B prędkość Wi-Fi spada poniżej 1 Mb/s podczas spotkań.', 'network', 'medium', 'open', 'Michał Kowalczyk'],
  ['Excel zawiesza się przy raporcie', 'Excel zawiesza się przy otwieraniu miesięcznego raportu sprzedaży (plik ok. 40 MB).', 'software', 'high', 'in_progress', 'Agnieszka Kamińska'],
  ['Konto dla nowego pracownika', 'Nowy pracownik działu księgowości potrzebuje konta w domenie i dostępu do systemu FK.', 'account', 'medium', 'closed', 'Joanna Szymańska'],
];

const comments = [
  [1, 'Serwis IT', 'Sprawdzę drukarkę dziś po 12:00.'],
  [2, 'Serwis IT', 'Problem dotyczy certyfikatu serwera VPN – trwa odnawianie.'],
  [2, 'Tomasz Wiśniewski', 'Dziękuję, czekam na informację.'],
  [7, 'Serwis IT', 'Proszę spróbować otworzyć plik w trybie awaryjnym Excela.'],
];

const insertTicket = db.prepare(
  `INSERT INTO tickets (title, description, category, priority, status, reporter, created_at, updated_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
);
const insertComment = db.prepare(
  'INSERT INTO comments (ticket_id, author, content, created_at) VALUES (?, ?, ?, ?)'
);

db.transaction(() => {
  if (force) {
    db.exec("DELETE FROM comments; DELETE FROM tickets; DELETE FROM sqlite_sequence WHERE name IN ('tickets', 'comments');");
  }
  const day = 24 * 60 * 60 * 1000;
  tickets.forEach((ticket, index) => {
    const date = new Date(Date.now() - (tickets.length - index) * day).toISOString();
    insertTicket.run(...ticket, date, date);
  });
  comments.forEach(([ticketId, author, content], index) => {
    insertComment.run(ticketId, author, content, new Date(Date.now() - (comments.length - index) * 3600 * 1000).toISOString());
  });
})();

console.log(`Dodano ${tickets.length} zgłoszeń i ${comments.length} komentarze (${dbPath}).`);
db.close();
