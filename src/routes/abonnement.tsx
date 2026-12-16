import { NOINDEX } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Crown } from "lucide-react";
import { PorteSujets } from "@/components/sujets/Porte";
import { BlocAbonnement } from "@/components/sujets/BlocAbonnement";

export const Route = createFileRoute("/abonnement")({
  head: () => ({ meta: [
    { title: "Abonnement Premium — RéviseBF" },
    { name: "description", content: "Passe à RéviseBF Premium : tous les sujets, les corrigés et IA ReviseBF." },
    NOINDEX,
  ] }),
  component: AbonnementPage,
});

function AbonnementPage() {
  return (
    <PorteSujets titre="Premium" icone={<Crown className="h-6 w-6 text-primary" />} chemin="/abonnement" theme="premium"
      intro="Tous les sujets, les corrigés et IA ReviseBF, sans limite de curiosité.">
      {(user) => <BlocAbonnement userId={user.id} separe={false} />}
    </PorteSujets>
  );
}
