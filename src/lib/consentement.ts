import { useSyncExternalStore } from "react";

export type Choix = "oui" | "non" | "";
const CLE = "revisebf-consentement";
const abonnes = new Set<() => void>();

const lire = (): Choix => { try { return (localStorage.getItem(CLE) as Choix) || ""; } catch { return ""; } };
export function choisir(c: Choix) {
  try { if (c) localStorage.setItem(CLE, c); else localStorage.removeItem(CLE); } catch { /* sans importance */ }
  abonnes.forEach((f) => f());
}
/** null tant que le téléphone n'a pas été lu (rendu côté serveur). */
export function useConsentement() {
  return useSyncExternalStore<Choix | null>((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, lire, () => null);
}
