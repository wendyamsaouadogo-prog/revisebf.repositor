// Questions officielles (liste des leçons du Burkina Faso).
// Chaque fichier "<classe>-<matiere>[-N].ts" est chargé automatiquement.
// Les fichiers découpés (-1, -2…) et "<classe>-geographie" sont fusionnés dans l'ordre.
import type { BLecon } from "../banque";

const mods = import.meta.glob<{ default: BLecon[] }>(["./*.ts", "!./index.ts"], { eager: true });

const MATIERES = ["philosophie", "histoire-geographie", "geographie", "svt", "mathematiques", "physique-chimie", "anglais"];

type Part = { classe: string; matiere: string; ordre: number; data: BLecon[] };
const parts: Part[] = [];
for (const [path, mod] of Object.entries(mods)) {
  const name = path.replace(/^\.\//, "").replace(/\.ts$/, "");
  const m = MATIERES.find((x) => name.includes(`-${x}`) && name.split(`-${x}`)[1]!.match(/^(-\d+)?$/));
  if (!m) continue;
  const classe = name.slice(0, name.indexOf(`-${m}`));
  const n = Number(name.split(`-${m}`)[1]!.slice(1) || 0);
  parts.push({
    classe,
    matiere: m === "geographie" ? "histoire-geographie" : m,
    ordre: (m === "geographie" ? 1000 : 0) + n,
    data: mod.default,
  });
}
parts.sort((a, b) => a.ordre - b.ordre);

export const NOUVELLE: Record<string, Record<string, BLecon[]>> = {};
for (const p of parts) {
  const c = (NOUVELLE[p.classe] ??= {});
  c[p.matiere] = [...(c[p.matiere] ?? []), ...p.data];
}
