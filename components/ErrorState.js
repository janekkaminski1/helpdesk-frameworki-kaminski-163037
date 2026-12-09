export default function ErrorState({ error, onRetry, title = 'Nie udało się wczytać danych.' }) {
  return (
    <div
      className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
      role="alert"
    >
      <div>
        <strong className="d-block">{title}</strong>
        <span>{error?.message}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-outline-danger btn-sm flex-shrink-0" onClick={onRetry}>
          Spróbuj ponownie
        </button>
      )}
    </div>
  );
}
