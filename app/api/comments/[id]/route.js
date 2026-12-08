import { deleteComment } from '@/lib/tickets';
import { errorResponse, getId, invalidId } from '@/lib/http';

// DELETE /api/comments/:id
export async function DELETE(_request, { params }) {
  const id = await getId(params);
  if (!id) return invalidId();

  return deleteComment(id)
    ? new Response(null, { status: 204 })
    : errorResponse(404, `Komentarz o id ${id} nie istnieje`);
}
