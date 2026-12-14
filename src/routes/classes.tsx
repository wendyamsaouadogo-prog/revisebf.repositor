import { seoPage, NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { CLASSES } from "@/data/curriculum";

export const Route = createFileRoute("/classes")({
  head: () => seoPage({ path: "/classes", title: "Réviser par classe, de la 6e à la Terminale — RéviseBF", description: "Choisis ta classe (6e, 5e, 4e, 3e, 2nde, 1ère, Terminale) et révise matière par matière avec des quiz adaptés aux programmes du Burkina Faso." }),
  component: Classes,
});

function Classes() {
  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">Choisis ta classe</h1>
      {(["Post-primaire", "Secondaire"] as const).map((cy) => (
        <div key={cy} className="mb-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{cy}</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CLASSES.filter((c) => c.cycle === cy).map((c) => (
              <Link key={c.id} to="/revision/$classe" params={{ classe: c.id }} className="feature-card text-center">
                <span className="font-display text-2xl font-bold">{c.nom}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{c.matieres.length} matières</span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </AppShell>
  );
}
