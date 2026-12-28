/** Petite mémoire sur le téléphone : on affiche tout de suite, puis on actualise. */
const PREFIXE = "revisebf-cache:";

// Copie en mémoire vive : un retour sur un écran est instantané.
const memoire = new Map<string, unknown>();

export function lireCache<T>(cle: string): T | null {
  if (memoire.has(cle)) return memoire.get(cle) as T;
  try { const v = localStorage.getItem(PREFIXE + cle); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
}
export function ecrireCache(cle: string, valeur: unknown) {
  memoire.set(cle, valeur);
  try { localStorage.setItem(PREFIXE + cle, JSON.stringify(valeur)); } catch { /* mémoire pleine : sans importance */ }
}
export function supprimerCache(cle: string) {
  memoire.delete(cle);
  try { localStorage.removeItem(PREFIXE + cle); } catch { /* sans importance */ }
}
/** À la déconnexion : on efface tout ce qui a été gardé. */
export function viderCache() {
  memoire.clear();
  try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIXE)).forEach((k) => localStorage.removeItem(k)); } catch { /* sans importance */ }
}
