'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApiData } from '@/lib/useApiData';
import PageHeader from '@/components/PageHeader';
import TicketCard from '@/components/TicketCard';
import TicketFilters from '@/components/TicketFilters';
import Pagination from '@/components/Pagination';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';

const PAGE_SIZE = 9;
const DEFAULT_FILTERS = { status: '', priority: '', category: '', sort: 'created_at:desc' };

// Komponent KLIENCKI: stan filtrów w przeglądarce, dane pobierane z API (GET /api/tickets)
export default function TicketsPage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  // wyszukiwanie z opóźnieniem 300 ms – nie wysyłamy żądania po każdym znaku
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const [sort, order] = filters.sort.split(':');
  const params = new URLSearchParams({
    status: filters.status,
    priority: filters.priority,
    category: filters.category,
    q: query,
    sort,
    order,
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  const { data, error, loading, reload } = useApiData(`/tickets?${params}`);

  function handleFilterChange(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
    setSearch('');
    setQuery('');
    setPage(1);
  }

  const hasFilters =
    search !== '' || Object.keys(DEFAULT_FILTERS).some((key) => filters[key] !== DEFAULT_FILTERS[key]);
  const tickets = data?.data ?? [];

  return (
    <>
      <PageHeader
        title="Zgłoszenia"
        description={data ? `Znalezione zgłoszenia: ${data.pagination.total}` : 'Lista zgłoszeń serwisowych'}
      >
        <Link href="/zgloszenia/nowe" className="btn btn-primary">Nowe zgłoszenie</Link>
      </PageHeader>

      <TicketFilters
        filters={filters}
        search={search}
        onFilterChange={handleFilterChange}
        onSearchChange={setSearch}
        onReset={resetFilters}
        canReset={hasFilters}
      />

      {error && <ErrorState error={error} onRetry={reload} />}

      {!error && !data && <LoadingState label="Wczytywanie zgłoszeń…" />}

      {!error && data && tickets.length === 0 && (
        <div className="card card-body text-center py-5">
          {hasFilters ? (
            <>
              <p className="mb-2">Żadne zgłoszenie nie pasuje do wybranych filtrów.</p>
              <div>
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={resetFilters}>
                  Wyczyść filtry
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="mb-2">Nie ma jeszcze żadnych zgłoszeń.</p>
              <div>
                <Link href="/zgloszenia/nowe" className="btn btn-primary btn-sm">Dodaj pierwsze zgłoszenie</Link>
              </div>
            </>
          )}
        </div>
      )}

      {!error && tickets.length > 0 && (
        <div className={loading ? 'is-loading' : undefined} aria-busy={loading}>
          <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="col">
                <TicketCard ticket={ticket} />
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </div>
      )}
    </>
  );
}
