import { Link } from "@tanstack/react-router";
import { Crown, Lock, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { AppShell } from "@/components/AppShell";
import { useUser } from "@/lib/auth";
import { useEnLigne } from "@/lib/reseau";

/** Page de la section Sujets : demande Internet et un compte, puis affiche le contenu. */
export function PorteSujets({ titre, icone, intro, chemin, children }: {
  titre: string; icone: ReactNode; intro: string; chemin: string; children: (user: User) => ReactNode;
}) {
  const { user, pret } = useUser();
  const enLigne = useEnLigne();
  return (
    <AppShell>
      <h1 className="mb-1 flex items-center gap-2 font-display text-2xl font-bold">{icone} {titre}</h1>
      <p className="mb-4 text-sm text-muted-foreground">{intro}</p>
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
    </AppShell>
  );
}

/** Les trois pages de la section : sujets, espace IA, abonnement. */
export function NavSujets({ actif }: { actif: "sujets" | "ia" | "abonnement" }) {
  const base = "pill flex-1 text-center text-xs";
  return (
    <div className="mb-4 flex gap-2">
      <Link to="/sujets" search={{ type: "", classe: "", matiere: "", sujet: "" }} className={`${base} ${actif === "sujets" ? "pill-on" : ""}`}>Sujets</Link>
      <Link to="/espace-ia" className={`${base} ${actif === "ia" ? "pill-on" : ""}`}>Espace IA</Link>
      <Link to="/abonnement" className={`${base} ${actif === "abonnement" ? "pill-on" : ""}`}>Abonnement</Link>
    </div>
  );
}

/** Carte premium affichée à un élève non abonné devant un contenu payant. */
export function Verrou({ titre, texte }: { titre: string; texte: string }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-primary/30 bg-card text-center" style={{ boxShadow: "var(--shadow-soft)" }}>
      <div className="px-5 pb-5 pt-7 text-primary-foreground" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" }}>
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/20"><Crown className="h-7 w-7" /></span>
        <p className="mt-3 text-[11px] font-bold uppercase tracking-wider opacity-90">RéviseBF Premium</p>
        <p className="mt-1 font-display text-xl font-bold leading-tight">{titre}</p>
      </div>
      <div className="space-y-3 p-5">
        <p className="text-sm text-muted-foreground">{texte}</p>
        <Link to="/abonnement" className="btn-primary w-full"><Crown className="h-4 w-4" /> Découvrir Premium</Link>
      </div>
    </div>
  );
}
