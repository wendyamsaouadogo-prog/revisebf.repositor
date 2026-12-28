import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ChoixNombre, Quiz, Resultat, type Detail, type Reprise } from "@/components/Quiz";
import { useQuestions } from "@/components/ContenuLoader";
import { ecrireCache, lireCache, supprimerCache } from "@/lib/cache";
import { getClasse, getMatiere, shuffle, type Question } from "@/data/curriculum";
import { saveResultat } from "@/lib/progress";

type S = { classe: string; matiere: string; lecon?: string | undefined };

export const Route = createFileRoute("/quiz")({
  validateSearch: (s: Record<string, unknown>): S => ({
    classe: String(s["classe"] ?? "6e"), matiere: String(s["matiere"] ?? "histoire-geographie"),
    lecon: s["lecon"] ? String(s["lecon"]) : undefined,
  }),
  head: () => ({ meta: [
    { title: "Quiz — RéviseBF" },
    { name: "description", content: "Choisis ton nombre de questions et réponds aux QCM et Vrai/Faux de ta leçon." },
    { property: "og:title", content: "Quiz — RéviseBF" },
    { property: "og:description", content: "Teste tes connaissances et partage ton bilan." },
    NOINDEX,
  ] }),
  component: QuizGarde,
});

type EnCours = Reprise & { qs: Question[] };

/** Attend les questions de la classe avant d'afficher le quiz. */
function QuizGarde() {
  const { classe, matiere, lecon } = Route.useSearch();
  const { pret, erreur } = useQuestions(classe);
  if (!pret) return <AppShell><p className="text-sm text-muted-foreground">{erreur ? "Impossible de charger les questions. Connecte-toi à Internet puis réessaie." : "Préparation du quiz…"}</p></AppShell>;
  return <QuizPage key={`${classe}|${matiere}|${lecon ?? ""}`} />;
}

function QuizPage() {
  const { classe, matiere, lecon } = Route.useSearch();
  const m = getMatiere(classe, matiere);
  const pool = useMemo(() => (m ? m.questions.filter((q) => !lecon || q.lecon === lecon) : []), [m, lecon]);
  const [qs, setQs] = useState<Question[] | null>(null);
  const [res, setRes] = useState<{ score: number; details: Detail[]; tempsMs: number } | null>(null);
  const [run, setRun] = useState(0);
  // Sauvegarde automatique : un quiz interrompu se reprend là où il s'est arrêté.
  const cle = `quiz:${classe}|${matiere}|${lecon ?? ""}`;
  const [sauve, setSauve] = useState<EnCours | null>(() => { const e = lireCache<EnCours>(cle); return e && e.i < e.qs.length ? e : null; });
  const [reprise, setReprise] = useState<Reprise | undefined>(undefined);

  if (!m || pool.length === 0) return <AppShell><p>Aucune question disponible. <Link to="/classes" className="text-primary">Retour</Link></p></AppShell>;
  const titre = lecon ? m.lecons.find((l) => l.id === lecon)?.titre : m.nom;
  const titres = Object.fromEntries(m.lecons.map((l) => [l.id, l.titre]));
  const entete = `${getClasse(classe)!.nom} · ${m.nom}${lecon ? ` · ${titre}` : ""}`;

  return (
    <AppShell title={entete}>
      <h1 className="mb-4 font-display text-xl font-bold">{titre}</h1>
      {!qs ? (
        <div className="space-y-4">
          {sauve && (
            <div className="card-soft space-y-3">
              <p className="text-sm font-semibold">Tu as un quiz en cours : question {sauve.i + 1} sur {sauve.qs.length}.</p>
              <button onClick={() => { setReprise(sauve); setQs(sauve.qs); }} className="btn-primary w-full">Reprendre mon quiz</button>
            </div>
          )}
          <ChoixNombre max={pool.length} onStart={(n) => { supprimerCache(cle); setSauve(null); setReprise(undefined); setQs(shuffle(pool).slice(0, n)); }} />
        </div>
      ) : !res ? (
        <Quiz key={run} questions={qs} reprise={reprise} onSauve={(r) => ecrireCache(cle, { ...r, qs })} onFinish={(score, details, tempsMs) => { supprimerCache(cle); setSauve(null); setRes({ score, details, tempsMs }); saveResultat({ date: Date.now(), classe, matiere, score, total: qs.length, mode: "classique", tempsMs }); }} />
      ) : (
        <Resultat tempsMs={res.tempsMs} score={res.score} total={qs.length} details={res.details} titres={titres} entete={entete}
          onRestart={() => { setQs(null); setRes(null); setRun(run + 1); }} />
      )}
    </AppShell>
  );
}
