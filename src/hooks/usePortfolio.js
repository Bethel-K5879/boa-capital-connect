import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Hook central pour la gestion du portefeuille utilisateur.
 * Charge le portfolio (soldes espèces SGI/SGO, KYC, PIN), les positions,
 * et fournit des helpers de mise à jour.
 */
export function usePortfolio() {
  const [portfolio, setPortfolio] = useState(null);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const { items: pfs } = await base44.entities.Portfolio.filter({}, { limit: 1 });
      let pf = pfs[0];
      if (!pf) {
        // Initialisation: aucun solde fictif — les espèces proviennent uniquement des dépôts enregistrés
        pf = await base44.entities.Portfolio.create({
          label: "Portefeuille principal",
          sgi_cash_balance: 0,
          sgo_cash_balance: 0,
          kyc_status: "VALIDE",
          pin_set: true,
          two_fa_enabled: true,
        });
      } else if (pf.sgi_cash_balance === 5_000_000 && pf.sgo_cash_balance === 3_000_000) {
        // Assainissement: soldes de démonstration hérités (aucun dépôt réel) → remis à zéro
        pf = await base44.entities.Portfolio.update(pf.id, {
          sgi_cash_balance: 0,
          sgo_cash_balance: 0,
        });
      }
      setPortfolio(pf);
      const { items: pos } = await base44.entities.Position.filter({}, { sort: "-created_date", limit: 100 });
      setPositions(pos);
    } catch (e) {
      console.error("usePortfolio error", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const refresh = load;

  return { portfolio, positions, loading, refresh };
}