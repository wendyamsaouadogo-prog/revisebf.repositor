import { lienSujet } from "@/lib/sujets";

/** Les sujets déjà ouverts restent sur le téléphone : la deuxième ouverture ne retélécharge rien. */
const NOM = "sujets-fichiers-v1";
const MAX = 30;
const cle = (chemin: string) => `${location.origin}/__fichiers__/${encodeURIComponent(chemin)}`;
const enCours = new Map<string, Promise<string>>();

export function fichierLocal(chemin: string): Promise<string> {
  let p = enCours.get(chemin);
  if (!p) {
    p = charger(chemin);
    p.catch(() => enCours.delete(chemin));
    enCours.set(chemin, p);
  }
  return p;
}

async function charger(chemin: string): Promise<string> {
  const boite = "caches" in window ? await caches.open(NOM).catch(() => null) : null;
  const garde = await boite?.match(cle(chemin));
  if (garde) return URL.createObjectURL(await garde.blob());
  const reponse = await fetch(await lienSujet(chemin));
  if (!reponse.ok) throw new Error("Fichier indisponible");
  const blob = await reponse.blob();
  if (boite) {
    try {
      await boite.put(cle(chemin), new Response(blob, { headers: { "Content-Type": blob.type } }));
      const tous = await boite.keys();
      for (let i = 0; i < tous.length - MAX; i++) await boite.delete(tous[i]!);
    } catch { /* mémoire pleine : le fichier s'affiche quand même */ }
  }
  return URL.createObjectURL(blob);
}

export async function viderFichiers() {
  enCours.clear();
  try { await caches.delete(NOM); } catch { /* rien à effacer */ }
}
