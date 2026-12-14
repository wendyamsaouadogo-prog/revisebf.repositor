import { seoPage, NOINDEX } from "@/lib/seo";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Picker } from "@/components/Picker";

export const Route = createFileRoute("/classique")({
  head: () => seoPage({ path: "/classique", title: "Quiz de révision par classe et par matière — RéviseBF", description: "Lance un quiz chronométré de QCM et de Vrai/Faux : choisis ta classe, ta matière et ton nombre de questions pour réviser au Burkina Faso." }),
  component: () => {
    const nav = useNavigate();
    return (
      <AppShell>
        <h1 className="mb-1 font-display text-2xl font-bold">Mode classique</h1>
        <p className="mb-5 text-sm text-muted-foreground">Questions mélangées, 30 secondes par question.</p>
        <Picker cta="Lancer le quiz" onPick={(classe, matiere) => nav({ to: "/quiz", search: { classe, matiere } })} />
      </AppShell>
    );
  },
});
