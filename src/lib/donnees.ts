import { useCallback, useEffect, useRef, useState } from "react";
import { ecrireCache, lireCache } from "@/lib/cache";
import { msg } from "@/lib/admin";

/**
 * Affiche tout de suite ce qui a déjà été chargé, puis actualise en arrière-plan.
 * À utiliser seulement dans des écrans affichés côté navigateur.
 */
export function useDonnees<T>(cle: string, chercher: () => Promise<T>) {
  const [etat, setEtat] = useState<{ cle: string; data: T | null; erreur: string }>(() => ({ cle, data: lireCache<T>(cle), erreur: "" }));
  const demande = useRef(chercher); demande.current = chercher;
  const actuelle = useRef(cle); actuelle.current = cle;
  const recharger = useCallback(async () => {
    try {
      const data = await demande.current();
      ecrireCache(cle, data);
      if (actuelle.current === cle) setEtat({ cle, data, erreur: "" });
    } catch (e) {
      if (actuelle.current === cle) setEtat({ cle, data: lireCache<T>(cle), erreur: msg(e) });
    }
  }, [cle]);
  useEffect(() => { void recharger(); }, [recharger]);
  const data = etat.cle === cle ? etat.data : lireCache<T>(cle);
  // Une erreur d'actualisation ne remplace jamais un contenu déjà affiché.
  return { data, erreur: etat.cle === cle && data === null ? etat.erreur : "", recharger };
}
