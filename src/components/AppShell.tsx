import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X, Home, Download, BookOpen, Play, Swords, BarChart3, Settings, Shield, Info, LifeBuoy, LogIn, LogOut, UserRound, ArrowLeft, Share2, GraduationCap, FileText, Bot, Crown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { nomAffiche, useUser } from "@/lib/auth";
import { MusicToggle } from "@/components/MusicToggle";
import { Guide } from "@/components/Guide";
import { RappelInscription } from "@/components/RappelInscription";
import { Partager } from "@/components/Partager";
import { InstallCard, InstallInvite } from "@/components/InstallApp";
import { estInstallee } from "@/lib/install";
import { Drapeau } from "@/components/Drapeau";
import { initMusique } from "@/lib/audio";
import { useLocation } from "@tanstack/react-router";
import { useEnLigne } from "@/lib/reseau";

const NAV = [
  { to: "/", label: "Accueil", icon: Home, tone: "tone-green" },
  { to: "/compte", label: "Mon compte", icon: UserRound, tone: "tone-violet" },
  { to: "/classes", label: "Réviser par classe", icon: BookOpen, tone: "tone-gold" },
  { to: "/cours", label: "Cours en ligne", icon: GraduationCap, tone: "tone-violet" },
  { to: "/sujets", label: "Sujets et exercices", icon: FileText, tone: "tone-gold" },
  { to: "/espace-ia", label: "Espace IA", icon: Bot, tone: "tone-sky" },
  { to: "/abonnement", label: "Abonnement Premium", icon: Crown, tone: "tone-gold" },
  { to: "/classique", label: "Mode classique", icon: Play, tone: "tone-sky" },
  { to: "/duel", label: "Duel en ligne", icon: Swords, tone: "tone-red" },
  { to: "/progression", label: "Progression", icon: BarChart3, tone: "tone-violet" },
  { to: "/parametres", label: "Paramètres", icon: Settings, tone: "tone-sky" },
  { to: "/confidentialite", label: "Confidentialité", icon: Shield, tone: "tone-green" },
  { to: "/conditions", label: "Conditions d'utilisation", icon: FileText, tone: "tone-sky" },
  { to: "/mentions-legales", label: "Mentions légales", icon: Info, tone: "tone-violet" },
  { to: "/a-propos", label: "À propos", icon: Info, tone: "tone-gold" },
  { to: "/aide", label: "Aide / Contact", icon: LifeBuoy, tone: "tone-red" },
] as const;

export function AppShell({ children, title }: { children: ReactNode; title?: string }) {
  const [open, setOpen] = useState(false);
  const [share, setShare] = useState(false);
  const [install, setInstall] = useState(false);
  const [deja, setDeja] = useState(true);
  useEffect(() => { setDeja(estInstallee()); }, []);
  const { user } = useUser();
  const nav = useNavigate();
  const router = useRouter();
  const { pathname } = useLocation();
  const enLigne = useEnLigne();
  useEffect(() => { initMusique(); }, []);
  const sortir = async () => { if (!window.confirm("Veux-tu vraiment te déconnecter ?")) return; await supabase.auth.signOut(); setOpen(false); nav({ to: "/", replace: true }); };
  const retour = () => { if (router.history.canGoBack()) router.history.back(); else nav({ to: "/" }); };
  return (
    <div className="min-h-screen">
      {pathname === "/" && <Guide />}
      <RappelInscription />
      {!enLigne && (
        <div className="sticky top-0 z-40 bg-accent px-4 py-1.5 text-center text-xs font-semibold text-accent-foreground">
          📡 Mode hors ligne — les quiz solo marchent, les duels nécessitent une connexion.
        </div>
      )}
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4">
          <button data-guide="menu" aria-label="Ouvrir le menu" onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-muted">
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/" className="flex items-center gap-2 font-display font-bold">
            <Drapeau className="h-5 w-auto" />
            <span className="whitespace-nowrap">Révise<span className="text-primary">BF</span></span>
          </Link>
          {title && <span className="hidden truncate text-sm text-muted-foreground sm:block">{title}</span>}
          <div className="ml-auto"><MusicToggle /></div>
          <div data-guide="connexion" className="flex items-center gap-2">
            {user ? (
              <Link to="/compte" aria-label="Mon compte" className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"><UserRound className="h-3.5 w-3.5" />{nomAffiche(user)}</Link>
            ) : (
              <Link to="/auth" search={{ next: "/" }} className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">Connexion</Link>
            )}
          </div>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-foreground/40 animate-in fade-in" onClick={() => setOpen(false)} />
          <nav className="absolute left-0 top-0 flex h-full w-72 flex-col overflow-y-auto bg-card p-4 shadow-xl animate-in slide-in-from-left">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-lg font-bold">Menu</span>
              <button aria-label="Fermer" onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-muted"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-1">
              {NAV.map(({ to, label, icon: Icon, tone }) => ((to === "/duel" || to === "/cours" || to === "/sujets" || to === "/espace-ia" || to === "/abonnement") && !enLigne) ? (
                <span key={to} className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm font-medium opacity-50">
                  <span className={`icon-badge h-8 w-8 ${tone}`}><Icon className="h-4 w-4" /></span> {label} <span className="text-[10px]">(connexion requise)</span>
                </span>
              ) : (
                <Link key={to} to={to} onClick={() => setOpen(false)} activeOptions={{ exact: true }}
                  className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm font-medium hover:bg-muted"
                  activeProps={{ className: "bg-primary/10 text-primary" }}>
                  <span className={`icon-badge h-8 w-8 ${tone}`}><Icon className="h-4 w-4" /></span> {label}
                </Link>
              ))}
              {!deja && (
                <button onClick={() => { setOpen(false); setInstall(true); }} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-sm font-medium hover:bg-muted">
                  <span className="icon-badge h-8 w-8 tone-gold"><Download className="h-4 w-4" /></span> Installer l'application
                </button>
              )}
              <button onClick={() => { setOpen(false); setShare(true); }} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-sm font-medium hover:bg-muted">
                <span className="icon-badge h-8 w-8 tone-green"><Share2 className="h-4 w-4" /></span> Partager l'application
              </button>
            </div>
            <div className="mt-auto pt-4">
              {user ? (
                <button onClick={sortir} className="btn-ghost w-full"><LogOut className="h-4 w-4" /> Se déconnecter</button>
              ) : (
                <Link to="/auth" search={{ next: "/" }} onClick={() => setOpen(false)} className="btn-primary w-full"><LogIn className="h-4 w-4" /> Connexion / Inscription</Link>
              )}
            </div>
          </nav>
        </div>
      )}
      {share && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setShare(false)} />
          <div className="relative w-full max-w-md">
            <button aria-label="Fermer" onClick={() => setShare(false)} className="absolute right-3 top-3 z-10 rounded-lg p-1 hover:bg-muted"><X className="h-5 w-5" /></button>
            <Partager />
          </div>
        </div>
      )}
      {install && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setInstall(false)} />
          <div className="relative w-full max-w-md">
            <button aria-label="Fermer" onClick={() => setInstall(false)} className="absolute right-3 top-3 z-10 rounded-lg p-1 hover:bg-muted"><X className="h-5 w-5" /></button>
            <InstallCard />
          </div>
        </div>
      )}
      <main className="mx-auto max-w-3xl px-4 py-6">
        {pathname === "/" && <InstallInvite />}
        {pathname !== "/" && (
          <div className="mb-4 flex gap-2">
            <button onClick={retour} className="pill flex items-center gap-1.5"><ArrowLeft className="h-4 w-4" /> Retour</button>
            <Link to="/" className="pill flex items-center gap-1.5"><Home className="h-4 w-4" /> Accueil</Link>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

export const AUTEUR = "SAOUADOGO W E Epiphane";

export function Copyright({ className = "" }: { className?: string }) {
  return (
    <p className={`text-center text-xs text-muted-foreground ${className}`}>
      © 2026 {AUTEUR} — RéviseBF. Tous droits réservés.
    </p>
  );
}

export function Page({ title, children, footer }: { title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">{title}</h1>
      <div className="card-soft space-y-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
      {footer}
    </AppShell>
  );
}
