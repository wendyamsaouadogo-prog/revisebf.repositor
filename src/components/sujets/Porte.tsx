import { Link } from "@tanstack/react-router";
import { Crown, Lock, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { AppShell } from "@/components/AppShell";
import { useUser } from "@/lib/auth";
import { useEnLigne } from "@/lib/reseau";

export type ThemeSection = "sujets" | "ia" | "premium" | "services";

/** Page de la section Sujets : demande Internet et un compte, puis affiche le contenu. */
export function PorteSujets({ titre, icone, intro, chemin, theme, illustration, children }: {
  titre: string; icone: ReactNode; intro: string; chemin: string; theme: ThemeSection; illustration?: ReactNode; children: (user: User) => ReactNode;
}) {
  const { user, pret } = useUser();
  const enLigne = useEnLigne();
  return (
    <AppShell>
      <div className={`palette-${theme}`}>
      <div className="relative mb-5 overflow-hidden rounded-3xl p-5 text-primary-foreground" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-glow))", boxShadow: "var(--shadow-soft)" }}>
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-10 right-12 h-24 w-24 rounded-full bg-white/10" />
        <h1 className="relative flex items-center gap-3 font-display text-2xl font-extrabold leading-tight tracking-tight">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 [&_svg]:!text-primary-foreground">{icone}</span>
          {titre}
        </h1>
        <p className={`relative mt-2 text-sm leading-relaxed opacity-95 ${illustration ? "pr-24" : ""}`}>{intro}</p>
        {illustration && <div className="pointer-events-none absolute -bottom-1 right-1">{illustration}</div>}
      </div>
      {!enLigne ? (
        <div className="card-soft space-y-2 text-center">
          <WifiOff className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="font-semibold">Pas de connexion Internet</p>
          <p className="text-sm text-muted-foreground">Cette section n'est pas disponible hors ligne. Reconnecte-toi, ou fais un quiz en attendant.</p>
          <Link to="/classique" className="btn-ghost w-full">Faire un quiz</Link>
        </div>
      ) : !pret ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : !user ? (
        <div className="card-soft space-y-3 text-center">
          <Lock className="mx-auto h-8 w-8 text-primary" />
          <p className="font-semibold">Connecte-toi pour continuer</p>
          <p className="text-sm text-muted-foreground">Crée un compte gratuit ou connecte-toi, puis reviens ici.</p>
          <Link to="/auth" search={{ next: chemin }} className="btn-primary w-full">Connexion / Inscription</Link>
        </div>
      ) : children(user)}
      </div>
    </AppShell>
  );
}

/** Carte premium affichée à un élève non abonné devant un contenu payant. */
export function Verrou({ titre, texte, retour }: { titre: string; texte: string; retour?: "/sujets" | "/espace-ia" | "/services" | "/services-pro" }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-primary/30 bg-card text-center" style={{ boxShadow: "var(--shadow-soft)" }}>
      <div className="px-5 pb-5 pt-7 text-primary-foreground" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" }}>
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/20"><Crown className="h-7 w-7" /></span>
        <p className="mt-3 text-[11px] font-bold uppercase tracking-wider opacity-90">RéviseBF Premium</p>
        <p className="mt-1 font-display text-xl font-bold leading-tight">{titre}</p>
      </div>
      <div className="space-y-3 p-5">
        <p className="text-sm text-muted-foreground">{texte}</p>
        <Link to="/abonnement" search={retour ? { retour } : {}} className="btn-primary w-full"><Crown className="h-4 w-4" /> Découvrir Premium</Link>
      </div>
    </div>
  );
}
