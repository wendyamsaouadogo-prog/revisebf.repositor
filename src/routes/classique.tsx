import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Picker } from "@/components/Picker";

export const Route = createFileRoute("/classique")({
  head: () => ({ meta: [
    { title: "Mode classique — RéviseBF" },
    { name: "description", content: "Lance un quiz par classe et par matière." },
    { property: "og:title", content: "Mode classique — RéviseBF" },
    { property: "og:description", content: "QCM et Vrai/Faux chronométrés." },
  ] }),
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
