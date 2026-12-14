import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ChoixNombre, Quiz, Resultat, type Detail } from "@/components/Quiz";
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
  component: QuizPage,
});

function QuizPage() {
  const { classe, matiere, lecon } = Route.useSearch();
  const m = getMatiere(classe, matiere);
  const pool = useMemo(() => (m ? m.questions.filter((q) => !lecon || q.lecon === lecon) : []), [m, lecon]);
  const [qs, setQs] = useState<Question[] | null>(null);
  const [res, setRes] = useState<{ score: number; details: Detail[]; tempsMs: number } | null>(null);
  const [run, setRun] = useState(0);

  if (!m || pool.length === 0) return <AppShell><p>Aucune question disponible. <Link to="/classes" className="text-primary">Retour</Link></p></AppShell>;
  const titre = lecon ? m.lecons.find((l) => l.id === lecon)?.titre : m.nom;
  const titres = Object.fromEntries(m.lecons.map((l) => [l.id, l.titre]));
  const entete = `${getClasse(classe)!.nom} · ${m.nom}${lecon ? ` · ${titre}` : ""}`;

  return (
    <AppShell title={entete}>
      <h1 className="mb-4 font-display text-xl font-bold">{titre}</h1>
      {!qs ? (
        <ChoixNombre max={pool.length} onStart={(n) => setQs(shuffle(pool).slice(0, n))} />
      ) : !res ? (
        <Quiz key={run} questions={qs} onFinish={(score, details, tempsMs) => { setRes({ score, details, tempsMs }); saveResultat({ date: Date.now(), classe, matiere, score, total: qs.length, mode: "classique", tempsMs }); }} />
      ) : (
        <Resultat tempsMs={res.tempsMs} score={res.score} total={qs.length} details={res.details} titres={titres} entete={entete}
          onRestart={() => { setQs(null); setRes(null); setRun(run + 1); }} />
      )}
    </AppShell>
  );
}
