import Link from 'next/link';
import { getQueue, getStats } from '@/lib/tickets';
import { STATUS } from '@/lib/labels';
import PageHeader from '@/components/PageHeader';
import TicketCard from '@/components/TicketCard';

// Komponent SERWEROWY: działa tylko na serwerze, czyta bazę bezpośrednio (bez fetch do API),
// do przeglądarki trafia gotowy HTML. force-dynamic = świeże dane przy każdym wejściu.
export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const stats = getStats();
  const queue = getQueue(6);
  const active = stats.byStatus.open + stats.byStatus.in_progress;

  return (
    <>
      <PageHeader
        title="Kolejka zgłoszeń"
        description={
          active === 0
            ? 'Wszystkie zgłoszenia są obsłużone.'
            : `Do obsługi: ${active}, w tym krytycznych: ${stats.criticalActive}.`
        }
      >
        <Link href="/zgloszenia" className="btn btn-outline-primary">Wszystkie zgłoszenia</Link>
      </PageHeader>

      <section className="card mb-5" aria-labelledby="status-title">
        <div className="card-body">
          <h2 id="status-title" className="h6 text-body-secondary mb-3">
            Zgłoszenia według statusu (razem: {stats.total})
          </h2>
          {stats.total > 0 && (
            <div className="progress-stacked queue-bar mb-3">
              {Object.entries(STATUS).map(([key, item]) =>
                stats.byStatus[key] > 0 ? (
                  <div
                    key={key}
                    className="progress"
                    role="progressbar"
                    aria-label={item.label}
                    aria-valuenow={stats.byStatus[key]}
                    aria-valuemin={0}
                    aria-valuemax={stats.total}
                    style={{ width: `${(stats.byStatus[key] / stats.total) * 100}%` }}
                  >
                    <div className={`progress-bar ${item.bar}`} />
                  </div>
                ) : null
              )}
            </div>
          )}
          <div className="row row-cols-2 row-cols-md-4 g-2">
            {Object.entries(STATUS).map(([key, item]) => (
              <div key={key} className="col">
                <div className="small text-body-secondary">
                  <span className={`legend-dot ${item.bar}`} aria-hidden="true" />
                  {item.label}
                </div>
                <div className="fs-4 fw-semibold">{stats.byStatus[key]}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="queue-title">
        <h2 id="queue-title" className="h5 mb-1">Do obsługi w pierwszej kolejności</h2>
        <p className="text-body-secondary small mb-3">Nowe i w toku, od najwyższego priorytetu i najdłużej czekających.</p>
        {queue.length === 0 ? (
          <div className="card card-body text-body-secondary">
            Brak aktywnych zgłoszeń. <Link href="/zgloszenia/nowe">Dodaj nowe zgłoszenie</Link>, gdy pojawi się problem.
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
            {queue.map((ticket) => (
              <div key={ticket.id} className="col">
                <TicketCard ticket={ticket} />
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
