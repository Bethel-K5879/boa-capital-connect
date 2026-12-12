import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Données d'analyse d'une société cotée : cours, dividendes, états financiers, documents.
 * Importées par un administrateur ; cache mémoire de 5 min par société.
 */
const TTL_MS = 5 * 60 * 1000;
const cache = new Map();

async function readAll(Entity, query, sort, fields) {
  const items = [];
  let cursor = null;
  for (let page = 0; page < 6; page++) {
    const res = await Entity.filter(query, { sort, limit: 5000, ...(fields ? { fields } : {}), ...(cursor ? { cursor } : {}) });
    items.push(...res.items);
    if (!res.has_more || !res.next_cursor) break;
    cursor = res.next_cursor;
  }
  return items;
}

export async function loadCompanyData(symbol, { force = false } = {}) {
  const hit = cache.get(symbol);
  if (!force && hit && Date.now() - hit.at < TTL_MS) return hit.data;
  const q = { symbol };
  const [prices, dividends, financials, documents] = await Promise.all([
    readAll(base44.entities.SecurityPrice, q, 'date', ['date', 'close', 'volume']),
    readAll(base44.entities.SecurityDividend, q, 'fiscal_year'),
    readAll(base44.entities.SecurityFinancial, q, 'fiscal_year'),
    readAll(base44.entities.SecurityDocument, q, '-published_at'),
  ]);
  const data = { prices, dividends, financials, documents };
  cache.set(symbol, { at: Date.now(), data });
  return data;
}

export function invalidateCompanyData(symbol) {
  cache.delete(symbol);
}

export function useCompanyData(symbol, reloadKey = 0) {
  const [state, setState] = useState({ loading: true, error: null, data: null });
  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    loadCompanyData(symbol, { force: reloadKey > 0 })
      .then((data) => { if (active) setState({ loading: false, error: null, data }); })
      .catch(() => { if (active) setState({ loading: false, error: "Données indisponibles", data: null }); });
    return () => { active = false; };
  }, [symbol, reloadKey]);
  return state;
}
