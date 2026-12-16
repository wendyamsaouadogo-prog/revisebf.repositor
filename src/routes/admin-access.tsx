import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, BookOpen, FileText, GraduationCap, LayoutDashboard, LogOut, ShieldAlert, Store, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { identifiantVersEmail, nomAffiche, useUser } from "@/lib/auth";
import { verifierAdmin } from "@/lib/admin";
import { AdminTableau } from "@/components/admin/AdminTableau";
import { AdminUtilisateurs } from "@/components/admin/AdminUtilisateurs";
import { AdminContenu } from "@/components/admin/AdminContenu";
import { AdminCours } from "@/components/admin/AdminCours";
import { AdminSujets } from "@/components/admin/AdminSujets";
import { AdminServices } from "@/components/admin/AdminServices";
import { AdminNotifications } from "@/components/admin/AdminNotifications";
import type { User } from "@supabase/supabase-js";

export const Route = createFileRoute("/admin-access")({
  head: () => ({ meta: [{ title: "Équipe — RéviseBF" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AdminAcces,
});

function Cadre({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-background"><div className="mx-auto max-w-3xl px-4 py-6">{children}</div></div>;
}

function AdminAcces() {
  const { user, pret } = useUser();
  const [admin, setAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    setAdmin(null);
    if (!user) return;
    let annule = false;
    void verifierAdmin(user.id).then((ok) => { if (!annule) setAdmin(ok); });
    return () => { annule = true; };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!pret) return <Cadre><p className="text-sm text-muted-foreground">Chargement…</p></Cadre>;
  if (!user) return <Cadre><Connexion /></Cadre>;
  if (admin === null) return <Cadre><p className="text-sm text-muted-foreground">Vérification de tes droits…</p></Cadre>;
  if (!admin) return <Cadre><Refuse nom={nomAffiche(user)} /></Cadre>;
  return <Cadre><Panneau user={user} /></Cadre>;
}

function Connexion() {
  const [id, setId] = useState(""); const [mdp, setMdp] = useState("");
  const [err, setErr] = useState(""); const [charge, setCharge] = useState(false);
  const entrer = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const email = identifiantVersEmail(id);
    if (!email || mdp.length < 6) return setErr("Entre ton e-mail et ton mot de passe.");
    setCharge(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: mdp });
    setCharge(false);
    if (error) setErr("Connexion impossible : e-mail ou mot de passe incorrect.");
  };
  return (
    <form onSubmit={entrer} className="card-soft mx-auto mt-10 max-w-sm space-y-3">
      <h1 className="font-display text-xl font-bold">Espace équipe ReviseBF</h1>
      <p className="text-sm text-muted-foreground">Connecte-toi avec le compte de l'équipe ReviseBF.</p>
      <input className="input" type="email" autoComplete="email" placeholder="E-mail" value={id} onChange={(e) => setId(e.target.value)} />
      <input className="input" type="password" autoComplete="current-password" placeholder="Mot de passe" value={mdp} onChange={(e) => setMdp(e.target.value)} />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button className="btn-primary w-full" disabled={charge}>{charge ? "Connexion…" : "Se connecter"}</button>
      <p className="text-center text-xs text-muted-foreground">Pas encore de compte ? <Link to="/auth" search={{ next: "/admin-access" }} className="font-semibold text-primary underline">Le créer d'abord</Link></p>
    </form>
  );
}

function Refuse({ nom }: { nom: string }) {
  return (
    <div className="card-soft mx-auto mt-10 max-w-sm space-y-3 text-center">
      <ShieldAlert className="mx-auto h-8 w-8 text-destructive" />
      <h1 className="font-display text-lg font-bold">Accès refusé</h1>
      <p className="text-sm text-muted-foreground">Le compte « {nom} » n'a pas accès à l'espace de l'équipe ReviseBF.</p>
      <button onClick={() => { if (window.confirm("Veux-tu vraiment te déconnecter ?")) void supabase.auth.signOut(); }} className="btn-ghost w-full"><LogOut className="h-4 w-4" /> Changer de compte</button>
      <Link to="/" className="block text-xs font-semibold text-primary underline">Retour à l'application</Link>
    </div>
  );
}

const ONGLETS = [
  { id: "tableau", label: "Tableau", icon: LayoutDashboard },
  { id: "utilisateurs", label: "Élèves", icon: Users },
  { id: "contenu", label: "Quiz", icon: BookOpen },
  { id: "cours", label: "Cours", icon: GraduationCap },
  { id: "sujets", label: "Sujets", icon: FileText },
  { id: "services", label: "Services", icon: Store },
  { id: "notifs", label: "Notifs", icon: Bell },
] as const;

function Panneau({ user }: { user: User }) {
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number]["id"]>("tableau");
  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-bold">Équipe ReviseBF</h1>
          <p className="truncate text-xs text-muted-foreground">Connecté : {nomAffiche(user)}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link to="/" className="pill !px-3 !py-1.5 text-xs">App</Link>
          <button onClick={() => { if (window.confirm("Veux-tu vraiment te déconnecter ?")) void supabase.auth.signOut(); }} className="pill !px-3 !py-1.5 text-xs" aria-label="Se déconnecter"><LogOut className="h-4 w-4" /></button>
        </div>
      </header>
      <nav className="grid grid-cols-7 gap-1.5">
        {ONGLETS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setOnglet(id)} className={`pill flex flex-col items-center justify-center gap-0.5 !px-1 !py-2 text-[11px] ${onglet === id ? "pill-on" : ""}`}>
            <Icon className="h-4 w-4" />{label}
          </button>
        ))}
      </nav>
      {onglet === "tableau" && <AdminTableau />}
      {onglet === "utilisateurs" && <AdminUtilisateurs moiId={user.id} />}
      {onglet === "contenu" && <AdminContenu />}
      {onglet === "cours" && <AdminCours />}
      {onglet === "sujets" && <AdminSujets />}
      {onglet === "services" && <AdminServices />}
      {onglet === "notifs" && <AdminNotifications />}
    </div>
  );
}
