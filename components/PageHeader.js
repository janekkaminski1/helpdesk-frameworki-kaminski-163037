// Nagłówek strony: tytuł, opcjonalny opis i akcje po prawej
export default function PageHeader({ title, description, children }) {
  return (
    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-3 mb-4">
      <div>
        <h1 className="h3 mb-1">{title}</h1>
        {description && <p className="text-body-secondary mb-0">{description}</p>}
      </div>
      {children && <div className="d-flex gap-2 flex-shrink-0">{children}</div>}
    </div>
  );
}
