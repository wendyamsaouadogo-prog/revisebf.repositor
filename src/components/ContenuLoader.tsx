import { useEffect, useState } from "react";
import { onClasses } from "@/data/curriculum";
import { chargerContenu } from "@/lib/contenu";

/**
 * Branche le contenu de la base de données : au démarrage on lit la copie du téléphone,
 * puis la base si elle a changé. Renvoie un numéro qui change quand le contenu est remplacé,
 * pour que les écrans se redessinent avec les nouvelles questions.
 */
export function useContenuVersion() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const stop = onClasses(() => setV((n) => n + 1));
    void chargerContenu();
    return stop;
  }, []);
  return v;
}
