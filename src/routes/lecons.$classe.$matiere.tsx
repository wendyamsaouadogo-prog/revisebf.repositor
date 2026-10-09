import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { getClasse, getMatiere } from "@/data/curriculum";

export const Route = createFileRoute("/lecons/$classe/$matiere")({
  loader: ({ params }) => {
    const m = getMatiere(params.classe, params.matiere); if (!m) throw notFound();
    return { titre: `${m.nom} ${getClasse(params.classe)!.nom}` };
  },
  head: ({ loaderData }) => ({ meta: [
    { title: `${loaderData?.titre ?? "Leçons"} — RéviseBF` },
    { name: "description", content: `Leçons et quiz de ${loaderData?.titre ?? ""}.` },
    { property: "og:title", content: `${loaderData?.titre ?? "Leçons"} — RéviseBF` },
    { property: "og:description", content: "Révise chaque leçon avec des QCM et des Vrai/Faux." },
  ] }),
  component: Lecons,
});

function Lecons() {
  const { classe, matiere } = Route.useParams();
  const c = getClasse(classe)!; const m = getMatiere(classe, matiere)!;
  return (
    <AppShell title={`${m.nom} · ${c.nom}`}>
      <Link to="/revision/$classe" params={{ classe }} className="text-sm text-primary">← {c.nom}</Link>
      <h1 className="mb-4 mt-2 font-display text-2xl font-bold">{m.emoji} {m.nom}</h1>
      <Link to="/quiz" search={{ classe, matiere }} className="btn-primary mb-4 w-full">Quiz sur toute la matière</Link>
      <div className="grid gap-2.5">
        {m.lecons.map((l, i) => {
          const n = m.questions.filter((q) => q.lecon === l.id).length;
          return (
            <Link key={l.id} to="/quiz" search={{ classe, matiere, lecon: l.id }} className="feature-card flex items-center gap-3">
              <span className="opt-letter">{i + 1}</span>
              <span className="flex-1"><span className="block font-semibold">{l.titre}</span><span className="text-xs text-muted-foreground">{n} questions</span></span>
              <span className="text-sm text-primary">Réviser →</span>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
