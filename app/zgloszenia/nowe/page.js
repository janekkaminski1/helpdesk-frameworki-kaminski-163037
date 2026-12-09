'use client';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import TicketForm from '@/components/TicketForm';
import { useToast } from '@/components/ToastProvider';

export default function NewTicketPage() {
  const router = useRouter();
  const showToast = useToast();

  // POST /api/tickets; błędy z API obsługuje TicketForm
  async function handleCreate(data) {
    const ticket = await api('/tickets', { method: 'POST', body: data });
    showToast('Zgłoszenie dodane');
    router.push(`/zgloszenia/${ticket.id}`);
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-9 col-xl-8">
        <PageHeader title="Nowe zgłoszenie" description="Opisz problem tak, żeby serwisant mógł go odtworzyć." />
        <div className="card">
          <div className="card-body p-3 p-md-4">
            <TicketForm submitLabel="Dodaj zgłoszenie" cancelHref="/zgloszenia" onSubmit={handleCreate} />
          </div>
        </div>
      </div>
    </div>
  );
}
