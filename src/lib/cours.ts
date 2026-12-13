import { db } from "@/lib/db";
import { supabase } from "@/integrations/supabase/client";

export type Chapitre = { id: string; classe: string; matiere: string; titre: string; ordre: number; publie: boolean };
export type LeconCours = { id: string; chapitre_id: string; titre: string; ordre: number; publie: boolean };
export type TypeRessource = "video" | "pdf" | "image" | "texte";
export type Ressource = {
  id: string; lecon_id: string; type: TypeRessource; titre: string;
  url: string | null; chemin: string | null; contenu: string | null; ordre: number;
};

export const BUCKET = "cours";
export const TAILLE_MAX = 50 * 1024 * 1024; // limite de Supabase (offre gratuite)
export const prochainOrdre = (l: { ordre: number }[]) => l.reduce((m, x) => Math.max(m, x.ordre), -1) + 1;

/** Transforme un lien de vidéo en adresse « intégrable ». YouTube (vidéo ou playlist) et Vimeo, ou un fichier vidéo direct. */
export type LienVideo = { genre: "iframe" | "direct"; src: string; fournisseur?: "youtube" | "vimeo"; playlistId?: string; videoId?: string };

/** Adresse intégrable d'une vidéo YouTube, éventuellement dans le contexte d'une playlist. */
export function adresseYoutube(videoId: string | null, playlistId: string | null, lecture = false): string {
  const base = videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : "https://www.youtube-nocookie.com/embed/videoseries";
  const q = new URLSearchParams();
  if (playlistId) q.set("list", playlistId);
  q.set("rel", "0"); q.set("enablejsapi", "1");
  if (lecture) q.set("autoplay", "1");
  return `${base}?${q.toString()}`;
}

export function lireLienVideo(brut: string): LienVideo | null {
  const url = brut.trim();
  if (!/^https?:\/\//i.test(url)) return null;
  const liste = /youtube\.com\/(?:playlist|watch|embed)[^#]*[?&]list=([\w-]+)/.exec(url)?.[1] ?? null;
  const yt = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(url);
  if (liste) return { genre: "iframe", fournisseur: "youtube", playlistId: liste, ...(yt?.[1] ? { videoId: yt[1] } : {}), src: adresseYoutube(yt?.[1] ?? null, liste) };
  if (yt?.[1]) return { genre: "iframe", fournisseur: "youtube", videoId: yt[1], src: adresseYoutube(yt[1], null) };
  const vm = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url);
  if (vm) return { genre: "iframe", fournisseur: "vimeo", src: `https://player.vimeo.com/video/${vm[1]}` };
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) return { genre: "direct", src: url };
  return null;
}

/* ---------- chapitres d'une vidéo ----------
   Les chapitres sont rangés dans la description de la vidéo, une ligne par chapitre : « 02:15 Titre ».
   Aucune modification de la base de données n'est nécessaire. */
export type ChapitreVideo = { debut: number; titre: string };
const LIGNE_CHAPITRE = /^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:\s+[-–—:.)]?\s*|[-–—:.)]\s*)(\S.*?)\s*$/;

function lireLigneChapitre(ligne: string): ChapitreVideo | null {
  const m = LIGNE_CHAPITRE.exec(ligne);
  if (!m) return null;
  const h = Number(m[1] ?? 0); const mn = Number(m[2]); const s = Number(m[3]);
  if (s > 59 || (m[1] !== undefined && mn > 59)) return null;
  return { debut: h * 3600 + mn * 60 + s, titre: m[4] ?? "" };
}
export function formaterTemps(secondes: number): string {
  const h = Math.floor(secondes / 3600); const m = Math.floor((secondes % 3600) / 60); const s = secondes % 60;
  const d2 = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${d2(m)}:${d2(s)}` : `${d2(m)}:${d2(s)}`;
}
/** Sépare la description d'une vidéo et ses chapitres. */
export function separerChapitresVideo(contenu: string | null | undefined): { description: string; chapitres: ChapitreVideo[]; texteChapitres: string } {
  const description: string[] = []; const chapitres: ChapitreVideo[] = [];
  for (const ligne of (contenu ?? "").replace(/\r\n?/g, "\n").split("\n")) {
    const c = lireLigneChapitre(ligne);
    if (c) chapitres.push(c); else description.push(ligne);
  }
  return {
    description: description.join("\n").trim(),
    chapitres,
    texteChapitres: chapitres.map((c) => `${formaterTemps(c.debut)} ${c.titre}`).join("\n"),
  };
}
/** Recolle description et chapitres (saisis dans deux champs) pour les enregistrer. Renvoie une erreur si une ligne n'est pas comprise. */
export function assemblerChapitresVideo(description: string, texteChapitres: string): { contenu: string | null; erreur?: string } {
  const lignes: string[] = [];
  for (const brute of texteChapitres.replace(/\r\n?/g, "\n").split("\n")) {
    if (!brute.trim()) continue;
    const c = lireLigneChapitre(brute);
    if (!c) return { contenu: null, erreur: `Chapitre non compris : « ${brute.trim()} ». Écris par exemple : 02:15 Les équations du 1er degré` };
    lignes.push(`${formaterTemps(c.debut)} ${c.titre}`);
  }
  const contenu = [description.trim(), lignes.join("\n")].filter(Boolean).join("\n\n");
  return { contenu: contenu || null };
}

/** Nom de fichier sans accents ni caractères interdits dans le stockage. */
export function nomFichierSur(nom: string): string {
  const pts = nom.lastIndexOf(".");
  const base = pts > 0 ? nom.slice(0, pts) : nom;
  const ext = pts > 0 ? nom.slice(pts + 1) : "";
  const propre = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const b = propre(base).slice(0, 60) || "fichier";
  const e = propre(ext).slice(0, 8);
  return e ? `${b}.${e}` : b;
}

/** Lien temporaire (1 h) pour lire un fichier privé. */
const liens = new Map<string, { url: string; expire: number }>();
/** Demande en une seule fois les liens de tous les fichiers d'une leçon (photos affichées tout de suite). */
export async function prechargerLiens(chemins: string[]) {
  const manquants = [...new Set(chemins)].filter((c) => { const l = liens.get(c); return !l || l.expire < Date.now(); });
  if (!manquants.length) return;
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(manquants, 3600);
  for (const d of data ?? []) if (d.path && d.signedUrl) {
    liens.set(d.path, { url: d.signedUrl, expire: Date.now() + 3000_000 });
    if (/\.(jpe?g|png|webp|gif)$/i.test(d.path)) { const img = new Image(); img.src = d.signedUrl; }
  }
}
export function lienEnCache(chemin: string): string | null {
  const l = liens.get(chemin); return l && l.expire > Date.now() ? l.url : null;
}
export async function lienTemporaire(chemin: string, secondes = 3600): Promise<string> {
  const c = lienEnCache(chemin); if (c) return c;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(chemin, secondes);
  if (error || !data?.signedUrl) throw new Error(error?.message ?? "Lien indisponible");
  liens.set(chemin, { url: data.signedUrl, expire: Date.now() + Math.min(secondes * 1000 - 600_000, 3000_000) });
  return data.signedUrl;
}

/** Réduit une photo (1600 px max) pour qu'elle se charge vite avec une petite connexion. */
export async function reduirePhoto(fichier: File, max = 1600, qualite = 0.8): Promise<{ blob: Blob; ext: string }> {
  try {
    const bmp = await createImageBitmap(fichier);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * k); canvas.height = Math.round(bmp.height * k);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", qualite));
    if (blob && blob.size < fichier.size) return { blob, ext: "jpg" };
  } catch { /* format non lisible : on envoie l'original */ }
  return { blob: fichier, ext: fichier.name.split(".").pop()?.toLowerCase() || "jpg" };
}

/** Envoie un fichier dans le stockage et renvoie son chemin. */
export async function envoyerFichier(leconId: string, corps: Blob, nom: string): Promise<string> {
  if (corps.size > TAILLE_MAX) throw new Error(`Fichier trop lourd (${Math.round(corps.size / 1048576)} Mo). Maximum : 50 Mo.`);
  const chemin = `${leconId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${nomFichierSur(nom)}`;
  const options: { upsert: boolean; contentType?: string } = { upsert: false };
  if (corps.type) options.contentType = corps.type;
  const { error } = await supabase.storage.from(BUCKET).upload(chemin, corps, options);
  if (error) throw new Error(error.message);
  return chemin;
}

export async function supprimerFichier(chemin: string) {
  await supabase.storage.from(BUCKET).remove([chemin]);
}

/** Relit une table triée par « ordre » avec un filtre. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function lireTable<T>(table: string, filtre: (q: any) => any): Promise<T[]> {
  const { data, error } = await filtre(db.from(table).select("*")).order("ordre").order("created_at");
  if (error) throw error;
  return (data ?? []) as T[];
}
