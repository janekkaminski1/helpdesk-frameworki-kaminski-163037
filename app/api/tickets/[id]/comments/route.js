import { NextResponse } from 'next/server';
import { createComment, getTicket, listComments } from '@/lib/tickets';
import { commentCreateSchema } from '@/lib/validation';
import { errorResponse, getId, invalidId, invalidJson, readJson, validationError } from '@/lib/http';

const notFound = (id) => errorResponse(404, `Zgłoszenie o id ${id} nie istnieje`);

// GET /api/tickets/:id/comments
export async function GET(_request, { params }) {
  const id = await getId(params);
  if (!id) return invalidId();
  if (!getTicket(id)) return notFound(id);

  return NextResponse.json(listComments(id));
}

// POST /api/tickets/:id/comments
export async function POST(request, { params }) {
  const id = await getId(params);
  if (!id) return invalidId();
  if (!getTicket(id)) return notFound(id);

  const json = await readJson(request);
  if (!json.ok) return invalidJson();

  const parsed = commentCreateSchema.safeParse(json.body);
  if (!parsed.success) return validationError(parsed.error);

  return NextResponse.json(createComment(id, parsed.data), { status: 201 });
}
