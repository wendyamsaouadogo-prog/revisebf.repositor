import { get, set, del } from "idb-keyval";
import { CLASSES, CLASSES_INTEGREES, chargerClasseIntegree, setClasses, type Classe, type Matiere, type Question } from "@/data/curriculum";
import { db, toutLire } from "@/lib/db";

const CLE = "revisebf-contenu";
type Cache = { version: string; classes: Classe[] };

export type MatiereRow = { id: string; classe: string; slug: string; nom: string; emoji: string; ordre: number };
export type LeconRow = { id: string; matiere_id: string; slug: string; titre: string; ordre: number };
export type QuestionRow = {
  id: string; lecon_id: string; type: "qcm" | "vf"; enonce: string; choix: string[] | null;
  bonne: number | null; vrai: boolean | null; explication: string | null; ordre: number;
};

export function construire(ms: MatiereRow[], ls: LeconRow[], qs: QuestionRow[]): Classe[] {
  const leconsPar = new Map<string, LeconRow[]>();
  for (const l of ls) leconsPar.set(l.matiere_id, [...(leconsPar.get(l.matiere_id) ?? []), l]);
  const qPar = new Map<string, QuestionRow[]>();
  for (const q of qs) qPar.set(q.lecon_id, [...(qPar.get(q.lecon_id) ?? []), q]);
  return CLASSES_INTEGREES.map((c) => {
    const matieres: Matiere[] = ms.filter((m) => m.classe === c.id).sort((a, b) => a.ordre - b.ordre).map((m) => {
      const lecons = (leconsPar.get(m.id) ?? []).sort((a, b) => a.ordre - b.ordre);
      const questions: Question[] = lecons.flatMap((l) =>
        (qPar.get(l.id) ?? []).sort((a, b) => a.ordre - b.ordre).map((q): Question =>
          q.type === "qcm"
            ? { type: "qcm", q: q.enonce, options: q.choix ?? [], answer: q.bonne ?? 0, lecon: l.slug, explication: q.explication ?? undefined }
            : { type: "vf", q: q.enonce, answer: !!q.vrai, lecon: l.slug, explication: q.explication ?? undefined },
        ),
      );
      return { id: m.slug, nom: m.nom, emoji: m.emoji, lecons: lecons.map((l) => ({ id: l.slug, titre: l.titre })), questions };
    });
    return { ...c, matieres };
  });
}

let enCours: Promise<void> | null = null;
let local: Promise<Cache | undefined> | null = null;

/** Copie du contenu gardée sur le téléphone (lue une seule fois, sans réseau). */
export function lireContenuLocal() {
  local ??= get<Cache>(CLE)
    .then((c) => { if (c?.classes?.length) setClasses(c.classes); return c; })
    .catch(() => undefined);
  return local;
}

/** Garantit que les questions d'une classe sont disponibles avant un quiz. */
export async function assurerQuestions(classeId: string) {
  await lireContenuLocal();
  if (CLASSES === CLASSES_INTEGREES) await chargerClasseIntegree(classeId);
}

/** Charge le contenu : copie locale d'abord (hors ligne), puis la base si elle a changé. */
export function chargerContenu(force = false) {
  if (typeof window === "undefined") return Promise.resolve();
  if (enCours && !force) return enCours;
  enCours = (async () => {
    const cache = force ? await get<Cache>(CLE).catch(() => undefined) : await lireContenuLocal();
    if (!navigator.onLine) return;
    try {
      const { data: v } = await db.from("app_textes").select("valeur").eq("cle", "content_version").maybeSingle();
      const version = (v?.valeur as string | undefined) ?? "";
      if (!version) { if (cache) { await del(CLE); setClasses(CLASSES_INTEGREES); } return; }
      if (!force && cache?.version === version) return;
      const [ms, ls, qs] = await Promise.all([
        toutLire<MatiereRow>("matieres", "*"),
        toutLire<LeconRow>("lecons", "*"),
        toutLire<QuestionRow>("questions", "*"),
      ]);
      if (ms.length === 0) { await del(CLE); setClasses(CLASSES_INTEGREES); return; }
      const classes = construire(ms, ls, qs);
      setClasses(classes);
      await set(CLE, { version, classes } satisfies Cache);
    } catch (e) {
      console.warn("Contenu : base injoignable, copie locale utilisée", e);
    }
  })();
  return enCours;
}
