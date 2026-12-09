import { CATEGORY, PRIORITY, STATUS } from '@/lib/labels';

export const SORT_OPTIONS = [
  { value: 'created_at:desc', label: 'Najnowsze' },
  { value: 'created_at:asc', label: 'Najstarsze' },
  { value: 'priority:desc', label: 'Najwyższy priorytet' },
  { value: 'updated_at:desc', label: 'Ostatnio zmienione' },
  { value: 'title:asc', label: 'Tytuł A–Z' },
];

function FilterSelect({ id, label, value, options, onChange, allLabel }) {
  return (
    <>
      <label htmlFor={id} className="form-label small mb-1">{label}</label>
      <select id={id} className="form-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {allLabel && <option value="">{allLabel}</option>}
        {options.map(([value, text]) => (
          <option key={value} value={value}>{text}</option>
        ))}
      </select>
    </>
  );
}

const entries = (map) => Object.entries(map).map(([key, item]) => [key, item.label]);

// Panel filtrów – komponent kontrolowany, stan trzyma strona listy
export default function TicketFilters({ filters, search, onFilterChange, onSearchChange, onReset, canReset }) {
  return (
    <div className="card mb-4">
      <div className="card-body">
        <div className="row g-2 g-md-3">
          <div className="col-12 col-lg-4">
            <label htmlFor="filter-search" className="form-label small mb-1">Szukaj</label>
            <input
              id="filter-search"
              type="search"
              className="form-control"
              placeholder="Szukaj w tytule i opisie"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <FilterSelect id="filter-status" label="Status" allLabel="Wszystkie" value={filters.status}
              options={entries(STATUS)} onChange={(v) => onFilterChange('status', v)} />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <FilterSelect id="filter-priority" label="Priorytet" allLabel="Wszystkie" value={filters.priority}
              options={entries(PRIORITY)} onChange={(v) => onFilterChange('priority', v)} />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <FilterSelect id="filter-category" label="Kategoria" allLabel="Wszystkie" value={filters.category}
              options={entries(CATEGORY)} onChange={(v) => onFilterChange('category', v)} />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <FilterSelect id="filter-sort" label="Sortowanie" value={filters.sort}
              options={SORT_OPTIONS.map((o) => [o.value, o.label])} onChange={(v) => onFilterChange('sort', v)} />
          </div>
        </div>
        {canReset && (
          <button type="button" className="btn btn-link btn-sm px-0 mt-2" onClick={onReset}>
            Wyczyść filtry
          </button>
        )}
      </div>
    </div>
  );
}
