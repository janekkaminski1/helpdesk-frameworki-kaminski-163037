'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useApiData } from '@/lib/useApiData';
import PageHeader from '@/components/PageHeader';
import TicketForm from '@/components/TicketForm';
import ErrorState from '@/components/ErrorState';
import LoadingState from '@/components/LoadingState';
import { useToast } from '@/components/ToastProvider';

export default function EditTicketPage() {
  const { id } = useParams();
  const router = useRouter();
  const showToast = useToast();
  const { data: ticket, error, loading, reload } = useApiData(`/tickets/${id}`);

  // PUT – formularz wysyła komplet pól
  async function handleSave(data) {
    await api(`/tickets/${id}`, { method: 'PUT', body: data });
    showToast('Zmiany zapisane');
    router.push(`/zgloszenia/${id}`);
  }

  if (error?.status === 404 || error?.status === 400) {
    return (
      <div className="text-center py-5">
        <h1 className="h3">Nie znaleziono zgłoszenia</h1>
        <p className="text-body-secondary">{error.message}.</p>
        <Link href="/zgloszenia" className="btn btn-primary">Wróć do listy</Link>
      </div>
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !ticket) return <LoadingState label="Wczytywanie zgłoszenia…" />;

  return (
    <div className="row justify-content-center">
      <div className="col-lg-9 col-xl-8">
        <PageHeader title={`Edycja zgłoszenia #${ticket.id}`} description={ticket.title} />
        <div className="card">
          <div className="card-body p-3 p-md-4">
            <TicketForm
              initialValues={ticket}
              showStatus
              submitLabel="Zapisz zmiany"
              cancelHref={`/zgloszenia/${id}`}
              onSubmit={handleSave}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
