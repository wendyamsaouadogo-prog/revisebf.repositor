import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { CLASSES } from "@/data/curriculum";

export const Route = createFileRoute("/classes")({
  head: () => ({ meta: [
    { title: "Réviser par classe — RéviseBF" },
    { name: "description", content: "Choisis ta classe, de la 6e à la Terminale, pour réviser matière par matière." },
    { property: "og:title", content: "Réviser par classe — RéviseBF" },
    { property: "og:description", content: "Toutes les classes du post-primaire et du secondaire." },
  ] }),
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
