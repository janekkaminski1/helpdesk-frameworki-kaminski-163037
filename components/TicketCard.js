import Link from 'next/link';
import { formatDate } from '@/lib/labels';
import { PriorityBadge, StatusBadge, categoryLabel } from './Badges';

// Karta zgłoszenia – bez hooków, więc działa w komponentach serwerowych i klienckich.
// Kolor lewej krawędzi oznacza priorytet.
export default function TicketCard({ ticket }) {
  return (
    <Link
      href={`/zgloszenia/${ticket.id}`}
      className={`card h-100 ticket-card priority-${ticket.priority} text-reset text-decoration-none`}
    >
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <span className="small text-body-secondary">
            #{ticket.id} {categoryLabel(ticket.category)}
          </span>
          <StatusBadge status={ticket.status} />
        </div>
        <h3 className="h6 card-title mb-1">{ticket.title}</h3>
        <p className="card-text small text-body-secondary line-clamp-2 mb-0">{ticket.description}</p>
      </div>
      <div className="card-footer bg-transparent d-flex justify-content-between align-items-center gap-2 small">
        <PriorityBadge priority={ticket.priority} />
        <span className="text-body-secondary text-end">
          {ticket.reporter}, {formatDate(ticket.created_at)}
        </span>
      </div>
    </Link>
  );
}
