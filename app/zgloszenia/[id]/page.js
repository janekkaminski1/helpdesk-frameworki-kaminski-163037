'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useApiData } from '@/lib/useApiData';
import { STATUS, formatDate } from '@/lib/labels';
import { PriorityBadge, StatusBadge, categoryLabel } from '@/components/Badges';
import CommentsSection from '@/components/CommentsSection';
import ConfirmModal from '@/components/ConfirmModal';
import ErrorState from '@/components/ErrorState';
import LoadingState from '@/components/LoadingState';
import { useToast } from '@/components/ToastProvider';

// Strona dynamiczna: /zgloszenia/[id] – parametr id odczytany przez useParams()
export default function TicketDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const showToast = useToast();
  const { data: ticket, error, loading, reload, setData } = useApiData(`/tickets/${id}`);
  const [savingStatus, setSavingStatus] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // PATCH – zmieniamy tylko jedno pole
  async function changeStatus(status) {
    setSavingStatus(status);
    try {
      const updated = await api(`/tickets/${id}`, { method: 'PATCH', body: { status } });
      setData(updated);
      showToast(`Status zmieniony na „${STATUS[status].label}”`);
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setSavingStatus(null);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api(`/tickets/${id}`, { method: 'DELETE' });
      showToast('Zgłoszenie usunięte');
      router.push('/zgloszenia');
    } catch (err) {
      showToast(err.message, 'danger');
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (error?.status === 404 || error?.status === 400) {
    return (
      <div className="text-center py-5">
        <h1 className="h3">Nie znaleziono zgłoszenia</h1>
        <p className="text-body-secondary">{error.message}. Mogło zostać usunięte.</p>
        <Link href="/zgloszenia" className="btn btn-primary">Wróć do listy</Link>
      </div>
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !ticket) return <LoadingState label="Wczytywanie zgłoszenia…" />;

  return (
    <>
      <Link href="/zgloszenia" className="link-secondary small d-inline-block mb-3">Wróć do listy</Link>

      <div className="row g-4">
        <div className="col-lg-8 d-flex flex-column gap-4">
          <article className={`card ticket-detail priority-${ticket.priority}`}>
            <div className="card-body p-3 p-md-4">
              <div className="d-flex flex-wrap gap-2 mb-2">
                <StatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
                <span className="badge text-bg-light border">{categoryLabel(ticket.category)}</span>
              </div>
              <h1 className="h3 mb-3">
                <span className="text-body-secondary fw-normal">#{ticket.id}</span> {ticket.title}
              </h1>
              <p className="preserve-lines mb-4">{ticket.description}</p>
              <dl className="row small mb-0">
                <dt className="col-sm-4 text-body-secondary fw-normal">Zgłaszający</dt>
                <dd className="col-sm-8">{ticket.reporter}</dd>
                <dt className="col-sm-4 text-body-secondary fw-normal">Utworzono</dt>
                <dd className="col-sm-8">{formatDate(ticket.created_at)}</dd>
                <dt className="col-sm-4 text-body-secondary fw-normal">Ostatnia zmiana</dt>
                <dd className="col-sm-8 mb-0">{formatDate(ticket.updated_at)}</dd>
              </dl>
            </div>
          </article>

          <CommentsSection ticketId={id} />
        </div>

        <aside className="col-lg-4">
          <div className="card mb-3">
            <div className="card-body">
              <h2 className="h6 mb-3">Zmień status</h2>
              <div className="d-grid gap-2" role="group" aria-label="Status zgłoszenia">
                {Object.entries(STATUS).map(([key, item]) => {
                  const current = ticket.status === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`btn btn-sm text-start ${current ? 'btn-primary' : 'btn-outline-secondary'}`}
                      aria-pressed={current}
                      disabled={current || savingStatus !== null}
                      onClick={() => changeStatus(key)}
                    >
                      {savingStatus === key && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="d-grid gap-2">
            <Link href={`/zgloszenia/${id}/edytuj`} className="btn btn-outline-primary">Edytuj zgłoszenie</Link>
            <button type="button" className="btn btn-outline-danger" onClick={() => setConfirmDelete(true)}>
              Usuń zgłoszenie
            </button>
          </div>
        </aside>
      </div>

      <ConfirmModal
        show={confirmDelete}
        title="Usunąć zgłoszenie?"
        message={`Zgłoszenie „${ticket.title}” zostanie usunięte razem z komentarzami. Tej operacji nie można cofnąć.`}
        confirmLabel="Usuń zgłoszenie"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
