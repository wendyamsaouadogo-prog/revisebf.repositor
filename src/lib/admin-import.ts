// Fonctions « pures » (sans appel à la base) pour préparer l'import du contenu intégré.
import type { Classe } from "@/data/curriculum";

export type Ligne = Record<string, unknown>;
export type PlanImport = { matieres: Ligne[]; lecons: Ligne[]; questions: Ligne[]; orphelines: number };

export const slugifier = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Donne un identifiant qui n'existe pas déjà : « histoire », « histoire-2 », « histoire-3 »… */
export function slugUnique(base: string, existants: string[]): string {
  const b = base || "element";
  if (!existants.includes(b)) return b;
  for (let i = 2; ; i++) if (!existants.includes(`${b}-${i}`)) return `${b}-${i}`;
}

/** Transforme le contenu intégré en lignes prêtes à être insérées (identifiants créés ici, pas besoin d'aller-retour). */
export function preparerImport(classes: Classe[], nouvelId: () => string = () => crypto.randomUUID()): PlanImport {
  const matieres: Ligne[] = []; const lecons: Ligne[] = []; const questions: Ligne[] = [];
  let orphelines = 0;
  for (const c of classes) {
    c.matieres.forEach((m, i) => {
      const mid = nouvelId();
      matieres.push({ id: mid, classe: c.id, slug: m.id, nom: m.nom, emoji: m.emoji, ordre: i });
      const parSlug = new Map<string, string>();
      m.lecons.forEach((l, j) => {
        if (parSlug.has(l.id)) return;
        const lid = nouvelId();
        parSlug.set(l.id, lid);
        lecons.push({ id: lid, matiere_id: mid, slug: l.id, titre: l.titre, ordre: j });
      });
      m.questions.forEach((q, k) => {
        const lid = parSlug.get(q.lecon);
        if (!lid) { orphelines++; return; }
        const base = { id: nouvelId(), lecon_id: lid, enonce: q.q, explication: q.explication ?? null, ordre: k };
        questions.push(q.type === "qcm"
          ? { ...base, type: "qcm", choix: q.options, bonne: q.answer, vrai: null }
          : { ...base, type: "vf", choix: null, bonne: null, vrai: q.answer });
      });
    });
  }
  return { matieres, lecons, questions, orphelines };
}
