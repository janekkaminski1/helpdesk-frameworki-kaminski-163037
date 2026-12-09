'use client';
import { useEffect } from 'react';

// Modal Bootstrapa sterowany stanem Reacta (bez bootstrap.js, który zmienia DOM poza Reactem)
export default function ConfirmModal({ show, title, message, confirmLabel = 'Usuń', busy = false, onConfirm, onCancel }) {
  useEffect(() => {
    if (!show) return;
    const onKey = (event) => event.key === 'Escape' && !busy && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [show, busy, onCancel]);

  if (!show) return null;

  return (
    <>
      <div
        className="modal fade show d-block"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        onClick={(event) => event.target === event.currentTarget && !busy && onCancel()}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="confirm-modal-title">{title}</h2>
              <button type="button" className="btn-close" aria-label="Zamknij" onClick={onCancel} disabled={busy} />
            </div>
            <div className="modal-body">{message}</div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={busy}>
                Anuluj
              </button>
              <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy} autoFocus>
                {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
