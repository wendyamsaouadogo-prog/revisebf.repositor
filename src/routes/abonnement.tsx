import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck, ChevronDown, Clock, Crown, Store } from "lucide-react";
import { PorteSujets } from "@/components/sujets/Porte";
import { BlocAbonnement } from "@/components/sujets/BlocAbonnement";
import { BlocAbonnementPro } from "@/components/services/BlocAbonnementPro";
import { useAccesPro } from "@/lib/services";

type Retour = "/sujets" | "/espace-ia" | "/services" | "/services-pro";
const NOM_RETOUR: Record<Retour, string> = { "/sujets": "Sujets et exercices", "/espace-ia": "l'Espace IA", "/services": "Services éducatifs", "/services-pro": "l'espace professionnel" };

export const Route = createFileRoute("/abonnement")({
  // « retour » : l'espace d'où vient la personne (bouton « Découvrir Premium »), pour y revenir après l'abonnement.
  validateSearch: (s: Record<string, unknown>): { retour?: Retour } => {
    const r = s["retour"];
    return r === "/sujets" || r === "/espace-ia" || r === "/services" || r === "/services-pro" ? { retour: r } : {};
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
          <SectionPro userId={user.id} />
        </>
      )}
    </PorteSujets>
  );
}

/** Tout en bas de la page Premium : l'abonnement des professionnels (tuteurs, librairies…), séparé de celui des élèves. */
function SectionPro({ userId }: { userId: string }) {
  const etat = useAccesPro(userId);
  const [ouvert, setOuvert] = useState(() => typeof window !== "undefined" && window.location.hash === "#pro");

  // Arrivée depuis l'espace professionnel (lien #pro) : on descend jusqu'à cette section.
  useEffect(() => {
    if (typeof window === "undefined" || window.location.hash !== "#pro") return;
    const t = setTimeout(() => document.getElementById("pro")?.scrollIntoView({ behavior: "smooth", block: "start" }), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <section id="pro" className="mt-10 scroll-mt-20 space-y-4" aria-labelledby="titre-pro">
      <div className="card-soft space-y-4 !p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><Store className="h-6 w-6" /></span>
          <div className="min-w-0 flex-1">
            <h2 id="titre-pro" className="font-display text-lg font-extrabold leading-tight tracking-tight">Premium professionnel</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Pour les professeurs, librairies et lieux de cours d'appui qui veulent présenter leur activité aux élèves de RéviseBF.</p>
          </div>
        </div>

        {etat.acces && <p className="flex items-center gap-2 rounded-xl bg-muted/70 px-3 py-2 text-sm font-semibold"><BadgeCheck className="h-4 w-4" /> Premium professionnel actif</p>}
        {!etat.acces && etat.enAttente && <p className="flex items-center gap-2 rounded-xl bg-muted/70 px-3 py-2 text-sm font-semibold"><Clock className="h-4 w-4" /> Paiement en cours de vérification</p>}
        {etat.erreur && <p className="text-xs text-destructive">{etat.erreur} — vérifie que supabase-services-v1.sql a bien été exécuté.</p>}

        <button type="button" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert} className={ouvert ? "btn-ghost w-full" : "btn-primary w-full"}>
          {ouvert ? "Masquer" : etat.acces ? "Voir mon abonnement" : "Souscrire au Premium professionnel"}
          <ChevronDown className={`h-4 w-4 transition ${ouvert ? "rotate-180" : ""}`} />
        </button>
      </div>

      {ouvert && !etat.chargement && !etat.erreur && <BlocAbonnementPro userId={userId} etat={etat} />}
      {ouvert && etat.chargement && <p className="text-sm text-muted-foreground">Chargement…</p>}

      {etat.acces && (
        <Link to="/services-pro" className="btn-ghost w-full">Aller à l'espace professionnel</Link>
      )}
    </section>
  );
}
