import { NOINDEX } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { clearResultats, getResultats, type Resultat } from "@/lib/progress";
import { getClasse, getMatiere } from "@/data/curriculum";

export const Route = createFileRoute("/progression")({
  head: () => ({ meta: [
    { title: "Ma progression — RéviseBF" },
    { name: "description", content: "Tes scores et statistiques de révision." },
    { property: "og:title", content: "Ma progression — RéviseBF" },
    { property: "og:description", content: "Suis tes résultats par matière." },
    NOINDEX,
  ] }),
  component: Progression,
});

function Progression() {
  const [r, setR] = useState<Resultat[]>([]);
  useEffect(() => setR(getResultats()), []);
  const total = r.reduce((n, x) => n + x.total, 0);
  const bons = r.reduce((n, x) => n + x.score, 0);
  const stats = [["Quiz joués", r.length], ["Réussite", total ? `${Math.round((bons / total) * 100)}%` : "—"], ["Bonnes réponses", bons]];
  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">Ma progression</h1>
      <div className="mb-6 grid grid-cols-3 gap-3">
        {stats.map(([l, v]) => <div key={l} className="feature-card text-center"><p className="font-display text-2xl font-bold">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>)}
      </div>
      {r.length === 0 ? <p className="text-sm text-muted-foreground">Aucun quiz joué pour l'instant.</p> : (
        <>
          <div className="space-y-2">
            {r.slice(0, 20).map((x) => (
              <div key={x.date} className="feature-card flex items-center justify-between text-sm">
                <span><b>{getMatiere(x.classe, x.matiere)?.nom}</b> · {getClasse(x.classe)?.nom}{x.mode === "duel" ? " · duel" : ""}<br /><span className="text-xs text-muted-foreground">{new Date(x.date).toLocaleDateString("fr-FR")}</span></span>
                <span className="font-display font-bold">{x.score}/{x.total}</span>
              </div>
            ))}
          </div>
          <button onClick={() => { if (confirm("Effacer l'historique ?")) { clearResultats(); setR([]); } }} className="btn-ghost mt-4">Effacer l'historique</button>
        </>
      )}
    </AppShell>
  );
}
