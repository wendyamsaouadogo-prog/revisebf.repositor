import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { getClasse } from "@/data/curriculum";

export const Route = createFileRoute("/revision/$classe")({
  loader: ({ params }) => { const c = getClasse(params.classe); if (!c) throw notFound(); return { nom: c.nom }; },
  head: ({ loaderData }) => ({ meta: [
    { title: `Matières de ${loaderData?.nom ?? "la classe"} — RéviseBF` },
    { name: "description", content: `Les matières à réviser en ${loaderData?.nom ?? ""}.` },
    { property: "og:title", content: `Réviser en ${loaderData?.nom ?? ""} — RéviseBF` },
    { property: "og:description", content: "Choisis une matière puis une leçon." },
  ] }),
  component: ClassePage,
});

function ClassePage() {
  const { classe } = Route.useParams();
  const c = getClasse(classe)!;
  return (
    <AppShell title={c.nom}>
      <Link to="/classes" className="text-sm text-primary">← Classes</Link>
      <h1 className="mb-4 mt-2 font-display text-2xl font-bold">{c.nom} · Matières</h1>
      <div className="grid gap-3">
        {c.matieres.map((m) => (
          <Link key={m.id} to="/lecons/$classe/$matiere" params={{ classe, matiere: m.id }} className="feature-card flex items-center gap-4">
            <span className="text-3xl">{m.emoji}</span>
            <span>
              <span className="block font-display font-semibold">{m.nom}</span>
              <span className="block text-xs text-muted-foreground">{m.lecons.length} leçons · {m.questions.length} questions</span>
            </span>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
