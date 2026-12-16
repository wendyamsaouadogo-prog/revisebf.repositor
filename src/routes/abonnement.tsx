import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Crown } from "lucide-react";
import { PorteSujets } from "@/components/sujets/Porte";
import { BlocAbonnement } from "@/components/sujets/BlocAbonnement";

type Retour = "/sujets" | "/espace-ia" | "/services";
const NOM_RETOUR: Record<Retour, string> = { "/sujets": "Sujets et exercices", "/espace-ia": "l'Espace IA", "/services": "Services éducatifs" };

export const Route = createFileRoute("/abonnement")({
  // « retour » : l'espace d'où vient l'élève (bouton « Découvrir Premium »), pour y revenir après l'abonnement.
  validateSearch: (s: Record<string, unknown>): { retour?: Retour } => {
    const r = s["retour"];
    return r === "/sujets" || r === "/espace-ia" || r === "/services" ? { retour: r } : {};
  },
  head: () => ({ meta: [
    { title: "Abonnement Premium — RéviseBF" },
    { name: "description", content: "Passe à RéviseBF Premium : tous les sujets, les corrigés et IA ReviseBF." },
    NOINDEX,
  ] }),
  component: AbonnementPage,
});

function AbonnementPage() {
  const { retour } = Route.useSearch();
  return (
    <PorteSujets titre="Premium" icone={<Crown className="h-6 w-6 text-primary" />} chemin="/abonnement" theme="premium"
      intro="Tous les sujets, les corrigés et IA ReviseBF, sans limite de curiosité.">
      {(user) => (
        <>
          {retour && <Link to={retour} className="btn-ghost mb-4 w-full"><ArrowLeft className="h-4 w-4" /> Retourner à {NOM_RETOUR[retour]}</Link>}
          <BlocAbonnement userId={user.id} separe={false} />
        </>
      )}
    </PorteSujets>
  );
}
