// Polskie nazwy i style wartości z bazy – jedno miejsce dla całego interfejsu
export const STATUS = {
  open: { label: 'Nowe', badge: 'bg-primary-subtle text-primary-emphasis border border-primary-subtle', bar: 'bg-primary' },
  in_progress: { label: 'W toku', badge: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle', bar: 'bg-warning' },
  resolved: { label: 'Rozwiązane', badge: 'bg-success-subtle text-success-emphasis border border-success-subtle', bar: 'bg-success' },
  closed: { label: 'Zamknięte', badge: 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle', bar: 'bg-secondary' },
};

export const PRIORITY = {
  low: { label: 'Niski' },
  medium: { label: 'Średni' },
  high: { label: 'Wysoki' },
  critical: { label: 'Krytyczny' },
};

export const CATEGORY = {
  hardware: { label: 'Sprzęt' },
  software: { label: 'Oprogramowanie' },
  network: { label: 'Sieć' },
  account: { label: 'Konta i dostępy' },
};

export function formatDate(iso) {
  return new Date(iso).toLocaleString('pl-PL', { dateStyle: 'medium', timeStyle: 'short' });
}
