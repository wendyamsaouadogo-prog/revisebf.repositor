import { useEffect } from "react";

/** Relit les données quand la personne revient sur l'application (les prix modifiés par l'équipe apparaissent alors). */
export function useAuRetour(relire: () => unknown) {
  useEffect(() => {
    const f = () => { if (document.visibilityState === "visible") void relire(); };
    window.addEventListener("focus", f);
    document.addEventListener("visibilitychange", f);
    return () => { window.removeEventListener("focus", f); document.removeEventListener("visibilitychange", f); };
  }, [relire]);
}
