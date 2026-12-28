// Questions officielles (liste des leçons du Burkina Faso).
// Chaque fichier "<classe>-<matiere>[-N].ts" est chargé automatiquement.
// Les fichiers découpés (-1, -2…) et "<classe>-geographie" sont fusionnés dans l'ordre.
import type { BLecon } from "../banque";

// Chargement à la demande : chaque fichier n'est téléchargé que quand on ouvre un quiz de sa classe.
const mods = import.meta.glob<{ default: BLecon[] }>(["./*.ts", "!./index.ts"]);

const MATIERES = ["philosophie", "histoire-geographie", "geographie", "svt", "mathematiques", "physique-chimie", "anglais"];

type Part = { classe: string; matiere: string; ordre: number; data: BLecon[] };
export type Nouvelle = Record<string, Record<string, BLecon[]>>;

/** Questions officielles d'une classe (ou de toutes les classes si rien n'est précisé). */
export async function chargerNouvelle(seule?: string): Promise<Nouvelle> {
  const choisis = Object.entries(mods).filter(([path]) => !seule || path.startsWith(`./${seule}-`));
  const parts: Part[] = [];
  await Promise.all(choisis.map(async ([path, charger]) => {
    const name = path.replace(/^\.\//, "").replace(/\.ts$/, "");
    const m = MATIERES.find((x) => name.includes(`-${x}`) && name.split(`-${x}`)[1]!.match(/^(-\d+)?$/));
    if (!m) return;
    const classe = name.slice(0, name.indexOf(`-${m}`));
    const n = Number(name.split(`-${m}`)[1]!.slice(1) || 0);
    parts.push({ classe, matiere: m === "geographie" ? "histoire-geographie" : m, ordre: (m === "geographie" ? 1000 : 0) + n, data: (await charger()).default });
  }));
  // Ordre stable quel que soit l'ordre d'arrivée des fichiers.
  parts.sort((a, b) => a.ordre - b.ordre || a.matiere.localeCompare(b.matiere));

  const out: Nouvelle = {};
  for (const p of parts) {
    const c = (out[p.classe] ??= {});
    c[p.matiere] = [...(c[p.matiere] ?? []), ...p.data];
  }
  return out;
}
