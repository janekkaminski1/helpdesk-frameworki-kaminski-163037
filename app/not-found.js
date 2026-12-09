import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="text-center py-5">
      <h1 className="h3">Nie ma takiej strony</h1>
      <p className="text-body-secondary">Adres jest niepoprawny albo strona została usunięta.</p>
      <Link href="/zgloszenia" className="btn btn-primary">Przejdź do listy zgłoszeń</Link>
    </div>
  );
}
