'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ticketReplaceSchema } from '@/lib/validation';
import { CATEGORY, PRIORITY, STATUS } from '@/lib/labels';
import { issuesToErrors } from '@/lib/api';

const EMPTY = { title: '', description: '', category: '', priority: 'medium', status: 'open', reporter: '' };

// Dla list rozwijanych krótszy komunikat niż ten z API
const SELECT_MESSAGES = {
  category: 'Wybierz kategorię z listy.',
  priority: 'Wybierz priorytet z listy.',
  status: 'Wybierz status z listy.',
};

// Ten sam schemat Zod, którego używa API – walidacja w przeglądarce i na serwerze ma te same zasady
function validate(values) {
  const result = ticketReplaceSchema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} };
  const errors = issuesToErrors(result.error.issues);
  for (const key of Object.keys(SELECT_MESSAGES)) {
    if (errors[key]) errors[key] = SELECT_MESSAGES[key];
  }
  return { data: null, errors };
}

const pickFields = (source) => Object.fromEntries(Object.keys(EMPTY).map((key) => [key, source?.[key] ?? EMPTY[key]]));

export default function TicketForm({ initialValues, showStatus = false, submitLabel, cancelHref, onSubmit }) {
  const [values, setValues] = useState(() => pickFields(initialValues));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  function handleChange(event) {
    const next = { ...values, [event.target.name]: event.target.value };
    setValues(next);
    // po pierwszej próbie wysłania błędy aktualizują się na bieżąco
    if (submitted) setErrors(validate(next).errors);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setFormError('');

    const { data, errors: validationErrors } = validate(values);
    setErrors(validationErrors);
    if (!data) return; // blokada wysłania niepoprawnych danych

    setSubmitting(true);
    try {
      await onSubmit(data); // po sukcesie strona nadrzędna przekierowuje użytkownika
    } catch (error) {
      setFormError(error.message);
      if (error.details?.length) setErrors(issuesToErrors(error.details));
      setSubmitting(false);
    }
  }

  const field = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  const fieldError = (name) =>
    errors[name] && <div id={`${name}-error`} className="invalid-feedback">{errors[name]}</div>;

  const inputClass = (base, name) => `${base}${errors[name] ? ' is-invalid' : ''}`;

  const options = (map) =>
    Object.entries(map).map(([value, item]) => (
      <option key={value} value={value}>{item.label}</option>
    ));

  const selectCol = showStatus ? 'col-md-4' : 'col-md-6';

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert-danger" role="alert">
          {formError}
        </div>
      )}

      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="title" className="form-label">Tytuł</label>
          <input type="text" className={inputClass('form-control', 'title')} placeholder="Np. Drukarka w pokoju 214 nie drukuje" {...field('title')} />
          {fieldError('title')}
        </div>

        <div className={`col-12 ${selectCol}`}>
          <label htmlFor="category" className="form-label">Kategoria</label>
          <select className={inputClass('form-select', 'category')} {...field('category')}>
            <option value="">Wybierz…</option>
            {options(CATEGORY)}
          </select>
          {fieldError('category')}
        </div>

        <div className={`col-12 ${selectCol}`}>
          <label htmlFor="priority" className="form-label">Priorytet</label>
          <select className={inputClass('form-select', 'priority')} {...field('priority')}>
            {options(PRIORITY)}
          </select>
          {fieldError('priority')}
        </div>

        {showStatus && (
          <div className="col-12 col-md-4">
            <label htmlFor="status" className="form-label">Status</label>
            <select className={inputClass('form-select', 'status')} {...field('status')}>
              {options(STATUS)}
            </select>
            {fieldError('status')}
          </div>
        )}

        <div className="col-12">
          <label htmlFor="description" className="form-label">Opis problemu</label>
          <textarea
            rows={5}
            className={inputClass('form-control', 'description')}
            placeholder="Co się dzieje, od kiedy i czego dotyczy? Jakie komunikaty widzisz?"
            {...field('description')}
          />
          {fieldError('description') || <div className="form-text">Od 10 do 2000 znaków.</div>}
        </div>

        <div className="col-12 col-md-6">
          <label htmlFor="reporter" className="form-label">Zgłaszający</label>
          <input type="text" className={inputClass('form-control', 'reporter')} placeholder="Imię i nazwisko" {...field('reporter')} />
          {fieldError('reporter')}
        </div>
      </div>

      <div className="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2 mt-4">
        {cancelHref && (
          <Link href={cancelHref} className="btn btn-outline-secondary">Anuluj</Link>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
