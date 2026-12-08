import { z } from 'zod';
import { CATEGORIES, PRIORITIES, STATUSES } from './schema.mjs';

// Pojedyncze pola – używane w kilku schematach poniżej
const fields = {
  title: z
    .string({ message: 'Tytuł jest wymagany i musi być tekstem' })
    .trim()
    .min(3, 'Tytuł musi mieć co najmniej 3 znaki')
    .max(120, 'Tytuł może mieć najwyżej 120 znaków'),
  description: z
    .string({ message: 'Opis jest wymagany i musi być tekstem' })
    .trim()
    .min(10, 'Opis musi mieć co najmniej 10 znaków')
    .max(2000, 'Opis może mieć najwyżej 2000 znaków'),
  category: z.enum(CATEGORIES, {
    message: `Kategoria musi być jedną z: ${CATEGORIES.join(', ')}`,
  }),
  priority: z.enum(PRIORITIES, {
    message: `Priorytet musi być jednym z: ${PRIORITIES.join(', ')}`,
  }),
  status: z.enum(STATUSES, {
    message: `Status musi być jednym z: ${STATUSES.join(', ')}`,
  }),
  reporter: z
    .string({ message: 'Zgłaszający jest wymagany i musi być tekstem' })
    .trim()
    .min(2, 'Zgłaszający musi mieć co najmniej 2 znaki')
    .max(100, 'Zgłaszający może mieć najwyżej 100 znaków'),
};

const objectMessage = { message: 'Treść żądania musi być obiektem JSON' };

// POST /api/tickets – priorytet i status mają wartości domyślne
export const ticketCreateSchema = z.object(
  {
    ...fields,
    priority: fields.priority.default('medium'),
    status: fields.status.default('open'),
  },
  objectMessage
);

// PUT /api/tickets/:id – pełna podmiana, wszystkie pola wymagane
export const ticketReplaceSchema = z.object(fields, objectMessage);

// PATCH /api/tickets/:id – częściowa edycja, wystarczy jedno pole.
// Celowo bez wartości domyślnych, żeby PATCH nie nadpisał np. statusu.
export const ticketUpdateSchema = z
  .object(fields, objectMessage)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Podaj co najmniej jedno pole do zmiany',
  });

// GET /api/tickets – parametry z adresu URL (zawsze przychodzą jako tekst)
export const ticketListQuerySchema = z.object({
  status: fields.status.optional(),
  priority: fields.priority.optional(),
  category: fields.category.optional(),
  q: z.string().trim().max(100, 'Fraza wyszukiwania może mieć najwyżej 100 znaków').optional(),
  sort: z
    .enum(['created_at', 'updated_at', 'title', 'priority', 'status'], {
      message: 'sort musi być jednym z: created_at, updated_at, title, priority, status',
    })
    .default('created_at'),
  order: z.enum(['asc', 'desc'], { message: 'order musi być asc albo desc' }).default('desc'),
  page: z.coerce
    .number({ message: 'page musi być liczbą' })
    .int('page musi być liczbą całkowitą')
    .min(1, 'page musi być większe lub równe 1')
    .default(1),
  limit: z.coerce
    .number({ message: 'limit musi być liczbą' })
    .int('limit musi być liczbą całkowitą')
    .min(1, 'limit musi być większy lub równy 1')
    .max(50, 'limit może wynosić najwyżej 50')
    .default(10),
});

// POST /api/tickets/:id/comments
export const commentCreateSchema = z.object(
  {
    author: z
      .string({ message: 'Autor jest wymagany i musi być tekstem' })
      .trim()
      .min(2, 'Autor musi mieć co najmniej 2 znaki')
      .max(100, 'Autor może mieć najwyżej 100 znaków'),
    content: z
      .string({ message: 'Treść komentarza jest wymagana i musi być tekstem' })
      .trim()
      .min(1, 'Treść komentarza nie może być pusta')
      .max(1000, 'Treść komentarza może mieć najwyżej 1000 znaków'),
  },
  objectMessage
);
