// Klient API używany przez komponenty klienckie (przeglądarka -> /api/...)
export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError('Brak połączenia z serwerem. Sprawdź, czy aplikacja działa, i spróbuj ponownie.', 0);
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error ?? `Serwer zwrócił błąd ${response.status}.`, response.status, data?.details ?? []);
  }
  return data;
}

// Zamienia błędy z Zod ({ path }) albo z API ({ field }) na { pole: komunikat }
export function issuesToErrors(issues = []) {
  const errors = {};
  for (const issue of issues) {
    const key = issue.field ?? issue.path?.join('.') ?? '';
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}
