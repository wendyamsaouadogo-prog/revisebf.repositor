import { PaiementWariguai } from "@/components/PaiementWariguai";
import { BadgeCheck, Crown } from "lucide-react";
import { nomPlan } from "@/lib/abonnement";
import type { EtatAccesPro } from "@/lib/services";

const DEGRADE = { background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" };
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—");

/** Premium professionnel : formules, paiement Wariguai, état. Tarifs séparés de ceux des élèves. */
export function BlocAbonnementPro({ etat }: { userId?: string; etat: EtatAccesPro }) {
  const { pro, actif } = etat;
  const joursRestants = actif?.fin ? Math.max(0, Math.ceil((new Date(actif.fin).getTime() - Date.now()) / 86_400_000)) : 0;

  return (
    <section className="theme-premium space-y-5 rounded-3xl border border-border bg-background p-4">
      <div className="relative overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-lg" style={DEGRADE}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15" />
        <p className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider"><Crown className="h-3.5 w-3.5" /> Premium professionnel</p>
        {actif ? (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Premium professionnel {nomPlan(actif.plan).toLowerCase()} actif</h2>
            <p className="relative mt-1.5 flex items-center gap-2 text-sm leading-relaxed opacity-95"><BadgeCheck className="h-4 w-4 shrink-0" /> Valable jusqu'au {date(actif.fin)} · {joursRestants} jour{joursRestants > 1 ? "s" : ""} restant{joursRestants > 1 ? "s" : ""}</p>
          </>
        ) : (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Présente-toi aux élèves de RéviseBF</h2>
            <p className="relative mt-1.5 text-sm leading-relaxed opacity-95">Professeur à domicile, librairie ou lieu de cours d'appui : publie ta fiche et reçois des demandes d'élèves, transmises par l'équipe ReviseBF.</p>
          </>
        )}
      </div>

      <PaiementWariguai offre="pro" mensuel={pro.prixMensuel} annuel={pro.prixAnnuel} actif={!!actif} onPaye={etat.recharger} />
    </section>
  );
}
