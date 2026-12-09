# Helpdesk – system zgłoszeń serwisowych

Projekt zaliczeniowy z przedmiotu **Ćwiczenia do wyboru – Frameworki programowania**
(Informatyka, studia I stopnia, semestr VII, rok akademicki 2026/2027).

Autor: Jan Kamiński (nr albumu 163037)

## Opis projektu

Aplikacja dla działu IT małej firmy. Pracownicy zgłaszają problemy ze sprzętem,
oprogramowaniem, siecią lub kontami użytkowników. Serwisanci przeglądają zgłoszenia,
filtrują je według statusu, priorytetu i kategorii, zmieniają ich status oraz dodają
komentarze z przebiegiem naprawy. Dzięki temu żadne zgłoszenie nie ginie w mailach,
a historia każdej awarii jest w jednym miejscu.

Najważniejsze funkcje:

- pełny CRUD zgłoszeń (tworzenie, lista, szczegóły, edycja, usuwanie),
- komentarze powiązane ze zgłoszeniem (drugi zasób),
- filtrowanie, wyszukiwanie pełnotekstowe, sortowanie i stronicowanie listy,
- walidacja danych wejściowych z czytelnymi komunikatami błędów,
- trwały zapis danych w bazie SQLite,
- responsywny interfejs: pulpit z kolejką zgłoszeń, lista z filtrami, szczegóły z komentarzami, formularze z walidacją.

## Wykorzystane frameworki

| Nazwa | Wersja | Kategoria | Rola w projekcie | Wykorzystane elementy |
|---|---|---|---|---|
| Next.js | 16.5.1 | A – framework aplikacji | Interfejs i API REST w jednym projekcie | App Router, routing oparty na plikach, dynamiczne segmenty `[id]`, route handlers, komponenty serwerowe i klienckie, `loading.js`, `not-found.js`, `next/font` |
| Bootstrap | *(z package.json)* | B – framework UI | Wygląd i responsywność interfejsu | Siatka (`container`, `row`, `row-cols-*`, `col-*`), navbar, karty, formularze z walidacją (`is-invalid`, `invalid-feedback`), badge, alert, spinner, pagination, progress-stacked, modal, toast; własny motyw przez zmienne CSS |
| Playwright | – | C – framework testowy | Testy end-to-end | *(część 3)* |

Biblioteki pomocnicze: **better-sqlite3** (dostęp do bazy SQLite), **Zod** (walidacja danych).

## Wymagania

- Node.js 20.9 lub nowszy (zalecana wersja LTS – 22 lub 24)
- npm

## Instalacja i uruchomienie

```bash
git clone https://github.com/janekkaminski1/helpdesk-frameworki-kaminski-163037.git
cd helpdesk-frameworki-kaminski-163037
npm install
cp .env.example .env        # Windows (cmd): copy .env.example .env
npm run seed                # opcjonalnie: przykładowe dane
npm run dev
```

Aplikacja działa pod adresem http://localhost:3000, API pod http://localhost:3000/api.

Baza danych tworzy się automatycznie przy pierwszym uruchomieniu. Dane są zapisywane
w pliku SQLite, więc nie znikają po ponownym uruchomieniu aplikacji.
Polecenie `npm run seed -- --force` czyści bazę i wstawia przykładowe dane od nowa.

### Zmienne środowiskowe (`.env.example`)

| Zmienna | Opis | Przykład |
|---|---|---|
| `DATABASE_PATH` | Ścieżka do pliku bazy SQLite | `./data/helpdesk.db` |

## API

Wszystkie endpointy przyjmują i zwracają JSON. Adres bazowy: `/api`.

### Endpointy

| Metoda | Ścieżka | Opis | Kody odpowiedzi |
|---|---|---|---|
| GET | `/api/tickets` | Lista zgłoszeń (filtry, wyszukiwanie, sortowanie, stronicowanie) | 200, 400 |
| POST | `/api/tickets` | Utworzenie zgłoszenia | 201, 400 |
| GET | `/api/tickets/:id` | Szczegóły zgłoszenia | 200, 400, 404 |
| PUT | `/api/tickets/:id` | Pełna podmiana zgłoszenia (wszystkie pola wymagane) | 200, 400, 404 |
| PATCH | `/api/tickets/:id` | Częściowa edycja (np. tylko status) | 200, 400, 404 |
| DELETE | `/api/tickets/:id` | Usunięcie zgłoszenia wraz z komentarzami | 204, 400, 404 |
| GET | `/api/tickets/:id/comments` | Komentarze zgłoszenia | 200, 400, 404 |
| POST | `/api/tickets/:id/comments` | Dodanie komentarza | 201, 400, 404 |
| DELETE | `/api/comments/:id` | Usunięcie komentarza | 204, 400, 404 |

### Zasób: zgłoszenie

| Pole | Typ | Zasady |
|---|---|---|
| `id` | liczba | nadawane automatycznie |
| `title` | tekst | wymagane, 3–120 znaków |
| `description` | tekst | wymagane, 10–2000 znaków |
| `category` | tekst | `hardware`, `software`, `network`, `account` |
| `priority` | tekst | `low`, `medium`, `high`, `critical` (domyślnie `medium`) |
| `status` | tekst | `open`, `in_progress`, `resolved`, `closed` (domyślnie `open`) |
| `reporter` | tekst | wymagane, 2–100 znaków |
| `created_at`, `updated_at` | data ISO 8601 | nadawane automatycznie |

### Zasób: komentarz

| Pole | Typ | Zasady |
|---|---|---|
| `id` | liczba | nadawane automatycznie |
| `ticket_id` | liczba | id zgłoszenia (z adresu URL) |
| `author` | tekst | wymagane, 2–100 znaków |
| `content` | tekst | wymagane, 1–1000 znaków |
| `created_at` | data ISO 8601 | nadawane automatycznie |

### Parametry listy `GET /api/tickets`

| Parametr | Opis | Domyślnie |
|---|---|---|
| `status`, `priority`, `category` | filtrowanie po wartości pola | – |
| `q` | wyszukiwanie w tytule i opisie | – |
| `sort` | `created_at`, `updated_at`, `title`, `priority`, `status` | `created_at` |
| `order` | `asc` lub `desc` | `desc` |
| `page` | numer strony (od 1) | `1` |
| `limit` | liczba wyników na stronę (1–50) | `10` |

### Przykład: utworzenie zgłoszenia

Żądanie:

```http
POST /api/tickets
Content-Type: application/json

{
  "title": "Nie działa skaner",
  "description": "Skaner w recepcji nie wysyła skanów na pocztę od wczoraj.",
  "category": "hardware",
  "priority": "high",
  "reporter": "Jan Kowalski"
}
```

Odpowiedź `201 Created` (nagłówek `Location: /api/tickets/9`):

```json
{
  "id": 9,
  "title": "Nie działa skaner",
  "description": "Skaner w recepcji nie wysyła skanów na pocztę od wczoraj.",
  "category": "hardware",
  "priority": "high",
  "status": "open",
  "reporter": "Jan Kowalski",
  "created_at": "2026-12-08T10:15:00.000Z",
  "updated_at": "2026-12-08T10:15:00.000Z"
}
```

### Przykład: lista z filtrem i stronicowaniem

Żądanie: `GET /api/tickets?status=open&sort=priority&order=desc&limit=2`

Odpowiedź `200 OK`:

```json
{
  "data": [
    { "id": 1, "title": "Drukarka na 2. piętrze nie drukuje", "priority": "high", "status": "open", "...": "..." },
    { "id": 5, "title": "Monitor miga po podłączeniu", "priority": "medium", "status": "open", "...": "..." }
  ],
  "pagination": { "page": 1, "limit": 2, "total": 4, "totalPages": 2 }
}
```

### Przykład: błąd walidacji

Żądanie z tytułem `"ab"` i kategorią `"drukarki"` daje odpowiedź `400 Bad Request`:

```json
{
  "error": "Niepoprawne dane wejściowe",
  "details": [
    { "field": "title", "message": "Tytuł musi mieć co najmniej 3 znaki" },
    { "field": "category", "message": "Kategoria musi być jedną z: hardware, software, network, account" }
  ]
}
```

### Przykład: nieistniejący zasób

`GET /api/tickets/9999` daje odpowiedź `404 Not Found`:

```json
{ "error": "Zgłoszenie o id 9999 nie istnieje" }
```

Gotowe żądania do wszystkich endpointów są w pliku [`requests.http`](requests.http)
(rozszerzenie REST Client w VS Code).

## Strony aplikacji

| Adres | Opis | Rodzaj komponentu |
|---|---|---|
| `/` | Pulpit: liczba zgłoszeń wg statusu i kolejka zgłoszeń do obsługi (od najwyższego priorytetu) | serwerowy |
| `/zgloszenia` | Lista zgłoszeń: wyszukiwanie, filtry (status, priorytet, kategoria), sortowanie, stronicowanie | kliencki |
| `/zgloszenia/nowe` | Formularz dodawania zgłoszenia z walidacją pól | kliencki |
| `/zgloszenia/[id]` | Szczegóły zgłoszenia (strona dynamiczna): zmiana statusu, usuwanie z potwierdzeniem, komentarze | kliencki |
| `/zgloszenia/[id]/edytuj` | Formularz edycji zgłoszenia | kliencki |

Pulpit jest **komponentem serwerowym** – wykonuje się na serwerze, czyta bazę bezpośrednio
i wysyła do przeglądarki gotowy HTML. Pozostałe strony są **komponentami klienckimi**
(`'use client'`) – mają stan i obsługę zdarzeń, a dane pobierają i zmieniają przez API REST.

Elementy interfejsu:

- walidacja formularzy w przeglądarce tym samym schematem Zod co w API (komunikaty przy polach, blokada wysłania),
- komunikaty podczas ładowania (spinner) i przy błędach (alert z przyciskiem „Spróbuj ponownie”),
- potwierdzenie przed usunięciem (modal) i powiadomienia o wyniku operacji (toast),
- kolor lewej krawędzi karty oznacza priorytet zgłoszenia,
- modal, toast i rozwijane menu Bootstrapa są sterowane stanem Reacta – bez pliku `bootstrap.js`, który zmienia DOM poza kontrolą Reacta.

## Struktura projektu

```
app/api/
  tickets/route.js                 GET (lista), POST
  tickets/[id]/route.js            GET, PUT, PATCH, DELETE
  tickets/[id]/comments/route.js   GET, POST
  comments/[id]/route.js           DELETE
lib/
  schema.mjs       definicja tabel i dozwolonych wartości
  db.js            połączenie z bazą SQLite
  tickets.js       zapytania SQL (warstwa dostępu do danych)
  validation.js    schematy walidacji Zod
  http.js          wspólne odpowiedzi błędów i pomocnicze funkcje
  labels.js        polskie nazwy statusów, priorytetów i kategorii
  api.js           klient API dla komponentów klienckich
  useApiData.js    hook: pobieranie danych ze stanem ładowania i błędu
app/
  page.js                      pulpit (komponent serwerowy)
  zgloszenia/page.js           lista
  zgloszenia/nowe/page.js      nowe zgłoszenie
  zgloszenia/[id]/page.js      szczegóły
  zgloszenia/[id]/edytuj/page.js  edycja
components/        AppNavbar, TicketCard, TicketForm, TicketFilters, CommentsSection,
                   ConfirmModal, ToastProvider, Pagination, Badges, PageHeader,
                   LoadingState, ErrorState
scripts/seed.mjs   przykładowe dane
```

## Uruchomienie testów

*(część 3)*

## Bezpieczeństwo

*(część 3 – audyt zależności)* Już w części 1 zastosowano:

- walidację wszystkich danych wejściowych po stronie serwera (Zod),
- zapytania parametryzowane – dane użytkownika nigdy nie są doklejane do SQL,
- białą listę kolumn sortowania,
- ograniczenia `CHECK` i klucze obce w bazie jako dodatkową warstwę ochrony,
- konfigurację w zmiennych środowiskowych (`.env` poza repozytorium).

## Zrzuty ekranu

Pulpit:

![Pulpit](docs/screenshots/pulpit.png)

Szczegóły zgłoszenia:

![Szczegóły zgłoszenia](docs/screenshots/szczegoly.png)

Lista zgłoszeń na telefonie:

<img src="docs/screenshots/lista-telefon.png" alt="Filtry na liście zgłoszeń na telefonie" width="280">
<img src="docs/screenshots/lista-telefon-2.png" alt="Karty zgłoszeń na telefonie" width="280">
