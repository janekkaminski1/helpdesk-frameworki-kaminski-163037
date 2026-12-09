// Stronicowanie Bootstrapa; ukryte, gdy jest tylko jedna strona
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  const item = (target, label, { disabled = false, active = false, ariaLabel } = {}) => (
    <li key={label} className={`page-item${disabled ? ' disabled' : ''}${active ? ' active' : ''}`}>
      <button
        type="button"
        className="page-link"
        onClick={() => onChange(target)}
        disabled={disabled || active}
        aria-label={ariaLabel}
        aria-current={active ? 'page' : undefined}
      >
        {label}
      </button>
    </li>
  );

  return (
    <nav aria-label="Strony listy zgłoszeń" className="mt-4">
      <ul className="pagination justify-content-center flex-wrap">
        {item(page - 1, '‹', { disabled: page === 1, ariaLabel: 'Poprzednia strona' })}
        {pages.map((p) => item(p, String(p), { active: p === page, ariaLabel: `Strona ${p}` }))}
        {item(page + 1, '›', { disabled: page === totalPages, ariaLabel: 'Następna strona' })}
      </ul>
    </nav>
  );
}
