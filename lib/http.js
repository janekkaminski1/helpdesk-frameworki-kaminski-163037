import { NextResponse } from 'next/server';

// Jednolity format błędów: { error: "...", details?: [{ field, message }] }
export function errorResponse(status, message, details) {
  return NextResponse.json(details ? { error: message, details } : { error: message }, { status });
}

export function validationError(zodError) {
  const details = zodError.issues.map((issue) => ({
    field: issue.path.length ? issue.path.join('.') : null,
    message: issue.message,
  }));
  return errorResponse(400, 'Niepoprawne dane wejściowe', details);
}

// "15" -> 15; "abc", "0", "-3", "1.5" -> null
export function parseId(value) {
  if (!/^\d+$/.test(String(value))) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// Odczyt params działa w Next.js 14 (obiekt) i 15+ (Promise)
export async function getId(params) {
  const { id } = await params;
  return parseId(id);
}

export async function readJson(request) {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return { ok: false };
  }
}

export const invalidJson = () => errorResponse(400, 'Treść żądania nie jest poprawnym JSON-em');
export const invalidId = () => errorResponse(400, 'Identyfikator musi być dodatnią liczbą całkowitą');
