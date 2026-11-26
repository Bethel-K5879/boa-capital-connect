import { useEffect, useRef, useState } from 'react';

/**
 * Registre des rechargements déclenchés par le « tirer pour actualiser » mobile.
 * Chaque page ou hook monté enregistre sa fonction de rechargement.
 */
const handlers = new Set();

export function useRefreshHandler(fn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const handler = () => ref.current();
    handlers.add(handler);
    return () => { handlers.delete(handler); };
  }, []);
}

/** Compteur incrémenté à chaque actualisation : à ajouter aux dépendances d'un chargement. */
export function useRefreshKey() {
  const [key, setKey] = useState(0);
  useRefreshHandler(() => setKey((k) => k + 1));
  return key;
}

export function runRefreshHandlers() {
  return Promise.allSettled([...handlers].map((h) => h()));
}