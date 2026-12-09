'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

// Pobiera dane z API i zwraca { data, error, loading, reload, setData }.
// Zmiana ścieżki (np. filtrów) albo reload() pobiera dane ponownie.
export function useApiData(path) {
  const [version, setVersion] = useState(0);
  const key = `${path}#${version}`;
  const [state, setState] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    api(path)
      .then((data) => !cancelled && setState({ key, data, error: null }))
      .catch((error) => !cancelled && setState({ key, data: null, error }));
    return () => {
      cancelled = true; // ignorujemy odpowiedź, jeśli w międzyczasie zmieniła się ścieżka
    };
  }, [path, key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback(
    (updater) =>
      setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })),
    []
  );

  return { data: state.data, error: state.error, loading: state.key !== key, reload, setData };
}
