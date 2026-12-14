export type Resultat = { date: number; classe: string; matiere: string; score: number; total: number; mode: "classique" | "duel"; tempsMs?: number };
const KEY = "hg-bf-resultats";
const SKEY = "hg-bf-settings";

export function getResultats(): Resultat[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function saveResultat(r: Resultat) {
  localStorage.setItem(KEY, JSON.stringify([r, ...getResultats()].slice(0, 200)));
  void import("@/lib/sync").then((m) => m.ajouterASynchroniser(r));
}
export function clearResultats() { localStorage.removeItem(KEY); }

export type Settings = { sons: boolean; chrono: boolean; musique: boolean; classe: string };
export function getSettings(): Settings {
  const d: Settings = { sons: true, chrono: true, musique: true, classe: "" };
  if (typeof window === "undefined") return d;
  try { return { ...d, ...JSON.parse(localStorage.getItem(SKEY) || "{}") }; } catch { return d; }
}
/** Événement envoyé à chaque changement de réglage : le son, la musique et les écrans s'alignent tout de suite. */
export const EVT_REGLAGES = "revisebf:reglages";
export function saveSettings(s: Settings) {
  localStorage.setItem(SKEY, JSON.stringify(s));
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVT_REGLAGES));
}
