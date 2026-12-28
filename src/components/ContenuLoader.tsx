import { useEffect, useState } from "react";
import { onClasses } from "@/data/curriculum";
import { assurerQuestions, chargerContenu, lireContenuLocal } from "@/lib/contenu";

/**
 * Branche le contenu de la base de données : au démarrage on lit la copie du téléphone,
 * puis, une fois la page affichée, la base si elle a changé. Renvoie un numéro qui change
 * quand le contenu est remplacé, pour que les écrans se redessinent.
 */
export function useContenuVersion() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const stop = onClasses(() => setV((n) => n + 1));
    void lireContenuLocal();
    const t = setTimeout(() => void chargerContenu(), 2500); // la page d'abord
    return () => { clearTimeout(t); stop(); };
  }, []);
  return v;
}

/** Charge les questions d'une classe. */
export function useQuestions(classeId: string) {
  const [etat, setEtat] = useState<{ classe: string; erreur: boolean } | null>(null);
  useEffect(() => {
    let annule = false;
    assurerQuestions(classeId)
      .then(() => { if (!annule) setEtat({ classe: classeId, erreur: false }); })
      .catch(() => { if (!annule) setEtat({ classe: classeId, erreur: true }); });
    return () => { annule = true; };
  }, [classeId]);
  const ici = etat?.classe === classeId ? etat : null;
  return { pret: !!ici && !ici.erreur, erreur: !!ici?.erreur };
}
