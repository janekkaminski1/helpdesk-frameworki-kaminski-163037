import { NextResponse } from 'next/server';
import { deleteTicket, getTicket, updateTicket } from '@/lib/tickets';
import { ticketReplaceSchema, ticketUpdateSchema } from '@/lib/validation';
import { errorResponse, getId, invalidId, invalidJson, readJson, validationError } from '@/lib/http';

const notFound = (id) => errorResponse(404, `Zgłoszenie o id ${id} nie istnieje`);

// GET /api/tickets/:id
export async function GET(_request, { params }) {
  const id = await getId(params);
  if (!id) return invalidId();

  const ticket = getTicket(id);
  return ticket ? NextResponse.json(ticket) : notFound(id);
}

// Wspólna logika dla PUT (pełna podmiana) i PATCH (częściowa edycja)
async function update(request, params, schema) {
  const id = await getId(params);
  if (!id) return invalidId();
  if (!getTicket(id)) return notFound(id);

  const json = await readJson(request);
  if (!json.ok) return invalidJson();

  const parsed = schema.safeParse(json.body);
  if (!parsed.success) return validationError(parsed.error);

  const ticket = updateTicket(id, parsed.data);
  return ticket ? NextResponse.json(ticket) : notFound(id);
}

// PUT /api/tickets/:id
export async function PUT(request, { params }) {
  return update(request, params, ticketReplaceSchema);
}

// PATCH /api/tickets/:id
export async function PATCH(request, { params }) {
  return update(request, params, ticketUpdateSchema);
}

// DELETE /api/tickets/:id – 204 No Content, bez treści odpowiedzi
export async function DELETE(_request, { params }) {
  const id = await getId(params);
  if (!id) return invalidId();

  return deleteTicket(id) ? new Response(null, { status: 204 }) : notFound(id);
}
