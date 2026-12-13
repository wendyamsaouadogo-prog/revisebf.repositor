import { supabase } from "@/integrations/supabase/client";
import { nomFichierSur, TAILLE_MAX } from "@/lib/cours";

export { lireTable, prochainOrdre, reduirePhoto, TAILLE_MAX } from "@/lib/cours";

export type TypeSujet = "bepc" | "bac" | "exercices" | "devoirs" | "autre";
export type RoleFichier = "sujet" | "corrige";
export type TypeFichier = "pdf" | "image" | "texte";

export type Sujet = {
  id: string; titre: string; type: TypeSujet; classe: string; matiere: string;
  annee: number | null; description: string; gratuit: boolean; publie: boolean; ordre: number; created_at: string;
};
export type FichierSujet = {
  id: string; sujet_id: string; role: RoleFichier; type: TypeFichier; titre: string;
  chemin: string | null; contenu: string | null; ordre: number;
};

export const TYPES_SUJET: { id: TypeSujet; label: string; court: string; emoji: string }[] = [
  { id: "bepc", label: "Sujets du BEPC", court: "BEPC", emoji: "🎓" },
  { id: "bac", label: "Sujets du Baccalauréat", court: "Bac", emoji: "🏅" },
  { id: "exercices", label: "Exercices", court: "Exercices", emoji: "✏️" },
  { id: "devoirs", label: "Devoirs et compositions", court: "Devoirs", emoji: "📝" },
  { id: "autre", label: "Autres sujets", court: "Autres", emoji: "📚" },
];
export const nomType = (t: string) => TYPES_SUJET.find((x) => x.id === t)?.court ?? t;

export const BUCKET_SUJETS = "sujets";

/* ---------- fichiers privés : liens temporaires ---------- */
const liens = new Map<string, { url: string; expire: number }>();
export function lienSujetEnCache(chemin: string): string | null {
  const l = liens.get(chemin); return l && l.expire > Date.now() ? l.url : null;
}
export async function lienSujet(chemin: string, secondes = 3600): Promise<string> {
  const c = lienSujetEnCache(chemin); if (c) return c;
  const { data, error } = await supabase.storage.from(BUCKET_SUJETS).createSignedUrl(chemin, secondes);
  if (error || !data?.signedUrl) throw new Error(error?.message ?? "Lien indisponible");
  liens.set(chemin, { url: data.signedUrl, expire: Date.now() + Math.min(secondes * 1000 - 600_000, 3000_000) });
  return data.signedUrl;
}
/** Demande en une fois les liens de tous les fichiers d'un sujet (les photos s'affichent tout de suite). */
export async function prechargerLiensSujet(chemins: string[]) {
  const manquants = [...new Set(chemins)].filter((c) => !lienSujetEnCache(c));
  if (!manquants.length) return;
  const { data } = await supabase.storage.from(BUCKET_SUJETS).createSignedUrls(manquants, 3600);
  for (const d of data ?? []) if (d.path && d.signedUrl) {
    liens.set(d.path, { url: d.signedUrl, expire: Date.now() + 3000_000 });
    if (/\.(jpe?g|png|webp|gif)$/i.test(d.path)) { const img = new Image(); img.src = d.signedUrl; }
  }
}

/** Envoie un fichier dans le stockage et renvoie son chemin. */
export async function envoyerFichierSujet(sujetId: string, corps: Blob, nom: string): Promise<string> {
  if (corps.size > TAILLE_MAX) throw new Error(`Fichier trop lourd (${Math.round(corps.size / 1048576)} Mo). Maximum : 50 Mo.`);
  const chemin = `${sujetId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${nomFichierSur(nom)}`;
  const options: { upsert: boolean; contentType?: string } = { upsert: false };
  if (corps.type) options.contentType = corps.type;
  const { error } = await supabase.storage.from(BUCKET_SUJETS).upload(chemin, corps, options);
  if (error) throw new Error(error.message);
  return chemin;
}
export async function supprimerFichiersSujet(chemins: string[]) {
  const liste = chemins.filter(Boolean);
  if (liste.length) await supabase.storage.from(BUCKET_SUJETS).remove(liste);
}
