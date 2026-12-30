import { PaiementWariguai } from "@/components/PaiementWariguai";
import { BadgeCheck, Crown } from "lucide-react";
import { nomPlan, useAcces } from "@/lib/abonnement";
import { CartePremium } from "@/components/sujets/ComparatifOffres";

/** Bloc « Abonnement Premium » : présentation, formules, paiement Wariguai, état de l'abonnement.
 *  Affiché sous Sujets, sous l'Espace IA et sur la page Abonnement. Toujours en couleur « or ». */
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—");
const DEGRADE = { background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" };

export function BlocAbonnement({ userId, separe = true }: { userId: string; separe?: boolean }) {
  const etat = useAcces(userId);

  if (etat.chargement) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (etat.erreur) return <p className="card-soft text-sm text-destructive">{etat.erreur}</p>;

  const { tarifs, actif } = etat;
  const libre = !tarifs.obligatoire;
  const joursRestants = actif?.fin ? Math.max(0, Math.ceil((new Date(actif.fin).getTime() - Date.now()) / 86_400_000)) : 0;
  const versFormules = () => document.getElementById("formules")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const ctaPremium = actif ? (
    <button type="button" onClick={versFormules} className="btn-primary w-full"><Crown className="h-4 w-4" /> Renouveler</button>
  ) : libre ? (
    <span className="btn-ghost w-full opacity-80">Déjà ouvert à tous</span>
  ) : (
    <button type="button" onClick={versFormules} className="btn-primary w-full"><Crown className="h-4 w-4" /> Choisir ma formule</button>
  );

  return (
    <section id="premium" className={`theme-premium scroll-mt-20 space-y-5 rounded-3xl border border-border bg-background p-4 ${separe ? "mt-8" : ""}`}>
      {/* Bandeau Premium */}
      <div className="relative overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-lg" style={DEGRADE}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15" />
        <div className="pointer-events-none absolute -bottom-12 right-10 h-28 w-28 rounded-full bg-white/10" />
        <p className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider"><Crown className="h-3.5 w-3.5" /> RéviseBF Premium</p>
        {actif ? (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Abonnement {nomPlan(actif.plan).toLowerCase()} actif</h2>
            <p className="relative mt-1.5 flex items-center gap-2 text-sm leading-relaxed opacity-95"><BadgeCheck className="h-4 w-4 shrink-0" /> Valable jusqu'au {date(actif.fin)} · {joursRestants} jour{joursRestants > 1 ? "s" : ""} restant{joursRestants > 1 ? "s" : ""}</p>
          </>
        ) : libre ? (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Accès libre pour le lancement</h2>
            <p className="relative mt-1.5 text-sm leading-relaxed opacity-95">Tous les sujets et IA ReviseBF sont ouverts à tout le monde pour le moment.</p>
          </>
        ) : etat.acces ? (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Accès complet</h2>
            <p className="relative mt-1.5 text-sm leading-relaxed opacity-95">Ton compte a un accès complet aux sujets et à IA ReviseBF.</p>
          </>
        ) : (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Révise plus vite, réussis mieux</h2>
            <p className="relative mt-1.5 text-sm leading-relaxed opacity-95">Débloque tous les sujets, les corrigés et ton assistant personnel IA ReviseBF.</p>
          </>
        )}
      </div>

      {/* Premium seul : la personne est déjà venue ici pour passer à Premium */}
      <div className="space-y-2">
        <h2 className="font-display text-lg font-extrabold tracking-tight">Ce que Premium t'apporte</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">Les sujets d'examen corrigés et IA ReviseBF te font gagner du temps et t'aident à comprendre tes erreurs, pour arriver prêt le jour de l'examen.</p>
      </div>
      <CartePremium tarifs={tarifs} plan={actif || (etat.acces && !libre) ? "premium" : null} libre={libre} cta={ctaPremium} />

      <PaiementWariguai offre="sujets" mensuel={tarifs.prixMensuel} annuel={tarifs.prixAnnuel} actif={!!actif} onPaye={etat.recharger} />
    </section>
  );
}

