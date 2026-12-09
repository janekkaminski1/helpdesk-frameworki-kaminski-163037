'use client';
import { useState } from 'react';
import { api, issuesToErrors } from '@/lib/api';
import { commentCreateSchema } from '@/lib/validation';
import { formatDate } from '@/lib/labels';
import { useApiData } from '@/lib/useApiData';
import { useToast } from './ToastProvider';
import ConfirmModal from './ConfirmModal';
import ErrorState from './ErrorState';
import LoadingState from './LoadingState';

const EMPTY = { author: '', content: '' };

export default function CommentsSection({ ticketId }) {
  const showToast = useToast();
  const { data: comments, error, loading, reload, setData } = useApiData(`/tickets/${ticketId}/comments`);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleChange = (event) => setValues((v) => ({ ...v, [event.target.name]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const result = commentCreateSchema.safeParse(values);
    if (!result.success) {
      setErrors(issuesToErrors(result.error.issues));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const comment = await api(`/tickets/${ticketId}/comments`, { method: 'POST', body: result.data });
      setData((list) => [...(list ?? []), comment]);
      setValues((v) => ({ ...v, content: '' })); // autor zostaje do kolejnego komentarza
      showToast('Komentarz dodany');
    } catch (err) {
      if (err.details?.length) setErrors(issuesToErrors(err.details));
      showToast(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api(`/comments/${toDelete.id}`, { method: 'DELETE' });
      setData((list) => list.filter((c) => c.id !== toDelete.id));
      showToast('Komentarz usunięty');
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <section className="card" aria-labelledby="comments-title">
      <div className="card-body">
        <h2 id="comments-title" className="h5 mb-3">
          Komentarze {comments && <span className="text-body-secondary fw-normal">({comments.length})</span>}
        </h2>

        {error && <ErrorState error={error} onRetry={reload} title="Nie udało się wczytać komentarzy." />}
        {!error && loading && !comments && <LoadingState label="Wczytywanie komentarzy…" />}
        {comments && comments.length === 0 && (
          <p className="text-body-secondary">Brak komentarzy. Opisz pierwszy krok naprawy albo dopytaj zgłaszającego.</p>
        )}

        {comments && comments.length > 0 && (
          <ul className="list-unstyled comment-list mb-4">
            {comments.map((comment) => (
              <li key={comment.id} className="comment">
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div>
                    <strong>{comment.author}</strong>
                    <span className="text-body-secondary small ms-2">{formatDate(comment.created_at)}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-link btn-sm link-danger p-0"
                    onClick={() => setToDelete(comment)}
                    aria-label={`Usuń komentarz autora ${comment.author}`}
                  >
                    Usuń
                  </button>
                </div>
                <p className="mb-0 preserve-lines">{comment.content}</p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} noValidate className="border-top pt-3">
          <div className="row g-2">
            <div className="col-12 col-md-4">
              <label htmlFor="author" className="form-label small">Autor</label>
              <input id="author" name="author" type="text" value={values.author} onChange={handleChange}
                className={`form-control${errors.author ? ' is-invalid' : ''}`} />
              {errors.author && <div className="invalid-feedback">{errors.author}</div>}
            </div>
            <div className="col-12 col-md-8">
              <label htmlFor="content" className="form-label small">Treść komentarza</label>
              <textarea id="content" name="content" rows={2} value={values.content} onChange={handleChange}
                className={`form-control${errors.content ? ' is-invalid' : ''}`} />
              {errors.content && <div className="invalid-feedback">{errors.content}</div>}
            </div>
          </div>
          <div className="text-end mt-2">
            <button type="submit" className="btn btn-outline-primary btn-sm" disabled={saving}>
              {saving && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              Dodaj komentarz
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        show={Boolean(toDelete)}
        title="Usunąć komentarz?"
        message="Komentarz zniknie z historii zgłoszenia. Tej operacji nie można cofnąć."
        confirmLabel="Usuń komentarz"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
