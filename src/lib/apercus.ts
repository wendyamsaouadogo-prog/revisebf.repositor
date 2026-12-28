import { createStore, clear, get, set } from "idb-keyval";
import { db } from "@/lib/db";
import { lienSujet, type FichierSujet } from "@/lib/sujets";
import { dessinerPage, ouvrirPdf } from "@/components/sujets/Lecteur";
import { ecrireCache, lireCache } from "@/lib/cache";

const magasin = () => createStore("revisebf-apercus", "images");
let stock: ReturnType<typeof createStore> | null = null;
const boite = () => (stock ??= magasin());

export type PremierFichier = Pick<FichierSujet, "sujet_id" | "type" | "chemin" | "contenu">;

// Une seule requête pour toutes les cartes affichées, au lieu d'une par carte.
let attente = new Map<string, ((f: PremierFichier | null) => void)[]>();
export function premierFichier(id: string): Promise<PremierFichier | null> {
  const garde = lireCache<PremierFichier>(`premier:${id}`);
  if (garde) return Promise.resolve(garde);
  return new Promise((resoudre) => {
    if (!attente.size) setTimeout(() => void envoyer(), 30);
    attente.set(id, [...(attente.get(id) ?? []), resoudre]);
  });
}
async function envoyer() {
  const lot = attente; attente = new Map();
  let lignes: PremierFichier[] = [];
  try {
    const { data } = await db.from("sujets_fichiers").select("sujet_id, type, chemin, contenu").in("sujet_id", [...lot.keys()]).eq("role", "sujet").order("ordre");
    lignes = (data ?? []) as PremierFichier[];
  } catch { /* hors ligne : les cartes gardent leur icône */ }
  for (const [id, attendus] of lot) {
    const l = lignes.find((x) => x.sujet_id === id) ?? null;
    if (l) ecrireCache(`premier:${id}`, { ...l, contenu: l.contenu?.slice(0, 600) ?? null });
    attendus.forEach((r) => r(l));
  }
}

// Deux miniatures à la fois au maximum : le téléphone reste fluide.
let actifs = 0;
const file: (() => void)[] = [];
async function tour<T>(travail: () => Promise<T>): Promise<T> {
  if (actifs >= 2) await new Promise<void>((r) => file.push(r));
  else actifs++;
  try { return await travail(); }
  finally { const suivant = file.shift(); if (suivant) suivant(); else actifs--; }
}

/** Petite image de la première page, gardée sur le téléphone : créée une seule fois. */
export async function miniature(f: PremierFichier): Promise<string> {
  const chemin = f.chemin!;
  const garde = await get<string>(chemin, boite()).catch(() => undefined);
  if (garde) return garde;
  return tour(async () => {
    const url = await lienSujet(chemin);
    let toile: HTMLCanvasElement;
    if (f.type === "pdf") {
      const doc = await ouvrirPdf(url);
      toile = await dessinerPage(doc, 1, 360);
      void doc.destroy?.();
    } else {
      const image = await createImageBitmap(await (await fetch(url)).blob());
      toile = document.createElement("canvas");
      toile.width = 360; toile.height = Math.round((image.height * 360) / image.width);
      const c = toile.getContext("2d")!;
      c.fillStyle = "#fff"; c.fillRect(0, 0, toile.width, toile.height);
      c.drawImage(image, 0, 0, toile.width, toile.height);
    }
    const petite = toile.toDataURL("image/jpeg", 0.72);
    await set(chemin, petite, boite()).catch(() => {});
    return petite;
  });
}

export async function viderApercus() {
  try { await clear(boite()); } catch { /* rien à effacer */ }
}

/** Miniature déjà fabriquée pour ce fichier (sinon rien). */
export const miniatureGardee = (chemin: string) => get<string>(chemin, boite()).catch(() => undefined);
