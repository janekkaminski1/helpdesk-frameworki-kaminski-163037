import { NextResponse } from 'next/server';
import { createTicket, listTickets } from '@/lib/tickets';
import { ticketCreateSchema, ticketListQuerySchema } from '@/lib/validation';
import { invalidJson, readJson, validationError } from '@/lib/http';

// GET /api/tickets – lista z filtrowaniem, wyszukiwaniem, sortowaniem i stronicowaniem
export async function GET(request) {
  // puste parametry (?status=) traktujemy jak brak parametru
  const raw = Object.fromEntries(
    [...request.nextUrl.searchParams.entries()].filter(([, value]) => value.trim() !== '')
  );
  const parsed = ticketListQuerySchema.safeParse(raw);
  if (!parsed.success) return validationError(parsed.error);

  return NextResponse.json(listTickets(parsed.data));
}

// POST /api/tickets – utworzenie zgłoszenia
export async function POST(request) {
  const json = await readJson(request);
  if (!json.ok) return invalidJson();

  const parsed = ticketCreateSchema.safeParse(json.body);
  if (!parsed.success) return validationError(parsed.error);

  const ticket = createTicket(parsed.data);
  return NextResponse.json(ticket, {
    status: 201,
    headers: { Location: `/api/tickets/${ticket.id}` },
  });
}
