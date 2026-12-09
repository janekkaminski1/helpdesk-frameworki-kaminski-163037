import { test, expect } from '@playwright/test';

// Unikalny tytuł, żeby testy nie myliły swoich danych
const unique = (prefix) => `${prefix} ${Date.now()}-${Math.floor(Math.random() * 10000)}`;

// Tworzy zgłoszenie bezpośrednio przez API – szybciej niż klikanie formularza w każdym teście
async function createTicket(request, overrides = {}) {
  const response = await request.post('/api/tickets', {
    data: {
      title: unique('Zgłoszenie testowe'),
      description: 'Opis zgłoszenia utworzonego na potrzeby testu.',
      category: 'hardware',
      priority: 'medium',
      reporter: 'Jan Testowy',
      ...overrides,
    },
  });
  expect(response.status()).toBe(201);
  return response.json();
}

const ticketHeading = (page, title) => page.getByRole('heading', { level: 1, name: new RegExp(title) });

test('pulpit pokazuje kolejkę zgłoszeń i pozwala przejść do listy', async ({ page, request }) => {
  const ticket = await createTicket(request, { title: unique('Awaria serwera'), priority: 'critical' });

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Kolejka zgłoszeń' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: ticket.title })).toBeVisible();

  await page.getByRole('navigation').getByRole('link', { name: 'Zgłoszenia', exact: true }).click();
  await expect(page).toHaveURL('/zgloszenia');
  await expect(page.getByRole('heading', { level: 1, name: 'Zgłoszenia' })).toBeVisible();
});

test('dodaje nowe zgłoszenie przez formularz', async ({ page }) => {
  const title = unique('Nie działa skaner');

  await page.goto('/zgloszenia/nowe');
  await page.getByLabel('Tytuł', { exact: true }).fill(title);
  await page.getByLabel('Kategoria', { exact: true }).selectOption('hardware');
  await page.getByLabel('Priorytet', { exact: true }).selectOption('high');
  await page.getByLabel('Opis problemu', { exact: true }).fill('Skaner w recepcji nie wysyła skanów na pocztę.');
  await page.getByLabel('Zgłaszający', { exact: true }).fill('Anna Testowa');
  await page.getByRole('button', { name: 'Dodaj zgłoszenie' }).click();

  await expect(page).toHaveURL(/\/zgloszenia\/\d+$/);
  await expect(ticketHeading(page, title)).toBeVisible();
  await expect(page.getByText('Zgłoszenie dodane')).toBeVisible();
});

// SCENARIUSZ NEGATYWNY: niepoprawne dane nie mogą zostać wysłane
test('formularz nie wysyła pustych danych i pokazuje błędy przy polach', async ({ page }) => {
  await page.goto('/zgloszenia/nowe');
  await page.getByRole('button', { name: 'Dodaj zgłoszenie' }).click();

  await expect(page.getByText('Tytuł musi mieć co najmniej 3 znaki')).toBeVisible();
  await expect(page.getByText('Wybierz kategorię z listy.')).toBeVisible();
  await expect(page.getByText('Opis musi mieć co najmniej 10 znaków')).toBeVisible();
  await expect(page.getByText('Zgłaszający musi mieć co najmniej 2 znaki')).toBeVisible();
  await expect(page).toHaveURL('/zgloszenia/nowe'); // formularz nie przeszedł dalej

  // po pierwszej próbie błędy znikają na bieżąco, gdy pole jest poprawne
  await page.getByLabel('Tytuł', { exact: true }).fill('Drukarka nie działa');
  await expect(page.getByText('Tytuł musi mieć co najmniej 3 znaki')).toBeHidden();
});

test('edytuje tytuł zgłoszenia', async ({ page, request }) => {
  const ticket = await createTicket(request);
  const newTitle = unique('Tytuł po edycji');

  await page.goto(`/zgloszenia/${ticket.id}/edytuj`);
  await page.getByLabel('Tytuł', { exact: true }).fill(newTitle);
  await page.getByRole('button', { name: 'Zapisz zmiany' }).click();

  await expect(page).toHaveURL(`/zgloszenia/${ticket.id}`);
  await expect(ticketHeading(page, newTitle)).toBeVisible();
  await expect(page.getByText('Zmiany zapisane')).toBeVisible();
});

test('zmienia status zgłoszenia', async ({ page, request }) => {
  const ticket = await createTicket(request);

  await page.goto(`/zgloszenia/${ticket.id}`);
  const inProgress = page.getByRole('button', { name: 'W toku', exact: true });
  await inProgress.click();

  await expect(page.getByText(/Status zmieniony na/)).toBeVisible();
  await expect(inProgress).toHaveAttribute('aria-pressed', 'true');

  const saved = await (await request.get(`/api/tickets/${ticket.id}`)).json();
  expect(saved.status).toBe('in_progress');
});

test('usuwa zgłoszenie dopiero po potwierdzeniu w oknie dialogowym', async ({ page, request }) => {
  const ticket = await createTicket(request);
  const dialog = page.getByRole('dialog');

  await page.goto(`/zgloszenia/${ticket.id}`);
  await expect(ticketHeading(page, ticket.title)).toBeVisible();

  // anulowanie nie usuwa zgłoszenia
  await page.getByRole('button', { name: 'Usuń zgłoszenie' }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Anuluj' }).click();
  await expect(dialog).toBeHidden();
  expect((await request.get(`/api/tickets/${ticket.id}`)).status()).toBe(200);

  // potwierdzenie usuwa
  await page.getByRole('button', { name: 'Usuń zgłoszenie' }).click();
  await dialog.getByRole('button', { name: 'Usuń zgłoszenie' }).click();
  await expect(page).toHaveURL('/zgloszenia');
  expect((await request.get(`/api/tickets/${ticket.id}`)).status()).toBe(404);
});

test('dodaje komentarz do zgłoszenia i odrzuca pusty komentarz', async ({ page, request }) => {
  const ticket = await createTicket(request);

  await page.goto(`/zgloszenia/${ticket.id}`);
  await page.getByRole('button', { name: 'Dodaj komentarz' }).click();
  await expect(page.getByText('Autor musi mieć co najmniej 2 znaki')).toBeVisible();
  await expect(page.getByText('Treść komentarza nie może być pusta')).toBeVisible();

  await page.getByLabel('Autor', { exact: true }).fill('Serwis IT');
  await page.getByLabel('Treść komentarza', { exact: true }).fill('Wymieniono toner w drukarce.');
  await page.getByRole('button', { name: 'Dodaj komentarz' }).click();

  await expect(page.getByText('Wymieniono toner w drukarce.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Komentarze (1)' })).toBeVisible();
});

test('wyszukuje zgłoszenie po tytule i filtruje je po statusie', async ({ page, request }) => {
  const ticket = await createTicket(request, { title: unique('Zebra') });

  await page.goto('/zgloszenia');
  await page.getByLabel('Szukaj', { exact: true }).fill(ticket.title);
  const cards = page.getByRole('heading', { level: 3 });
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveText(ticket.title);

  // zgłoszenie ma status „Nowe”, więc filtr „Zamknięte” nie znajdzie nic
  await page.getByLabel('Status', { exact: true }).selectOption('closed');
  await expect(page.getByText('Żadne zgłoszenie nie pasuje do wybranych filtrów.')).toBeVisible();
});

// SCENARIUSZ NEGATYWNY na poziomie API: walidacja po stronie serwera działa niezależnie od formularza
test('API odrzuca niepoprawne dane (400) i nieistniejące zasoby (404)', async ({ request }) => {
  const invalid = await request.post('/api/tickets', {
    data: { title: 'ab', description: 'krótki', category: 'drukarki' },
  });
  expect(invalid.status()).toBe(400);
  const body = await invalid.json();
  expect(body.error).toBe('Niepoprawne dane wejściowe');
  expect(body.details.map((detail) => detail.field)).toEqual(
    expect.arrayContaining(['title', 'description', 'category', 'reporter'])
  );

  const brokenJson = await request.post('/api/tickets', {
    headers: { 'Content-Type': 'application/json' },
    data: '{niepoprawny json',
  });
  expect(brokenJson.status()).toBe(400);

  const missing = await request.get('/api/tickets/999999');
  expect(missing.status()).toBe(404);
  expect((await missing.json()).error).toBe('Zgłoszenie o id 999999 nie istnieje');

  expect((await request.get('/api/tickets/abc')).status()).toBe(400);
});
