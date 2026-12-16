import { messageClair } from "@/lib/erreurs";
import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { nomAffiche, useUser } from "@/lib/auth";

export const Route = createFileRoute("/compte")({
  head: () => ({ meta: [
    { title: "Mon compte — RéviseBF" },
    { name: "description", content: "Modifie ton nom, ton adresse e-mail et ton mot de passe RéviseBF." },
    { property: "og:title", content: "Mon compte — RéviseBF" },
    { property: "og:description", content: "Gère ton profil RéviseBF." },
    NOINDEX,
  ] }),
  component: Compte,
});

function Compte() {
  const { user, pret } = useUser();
  const [nom, setNom] = useState(""); const [id, setId] = useState(""); const [mdp, setMdp] = useState("");
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  useEffect(() => { if (user) { setNom(nomAffiche(user)); setId(user.email ?? ""); } }, [user]);

  const run = async (p: Promise<{ error: { message: string } | null }>, ok: string) => {
    setMsg(""); setErr("");
    const { error } = await p;
    if (error) setErr(error.message.includes("registered") || error.message.includes("exists") ? "Cette adresse e-mail est déjà utilisée." : messageClair(error.message));
    else setMsg(ok);
  };

  if (!pret) return <AppShell>{null}</AppShell>;
  if (!user) return (
    <AppShell><div className="card-soft space-y-3 text-center"><p>Connecte-toi pour gérer ton compte.</p>
      <Link to="/auth" search={{ next: "/compte" }} className="btn-primary">Connexion</Link></div></AppShell>
  );
  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">Mon compte</h1>
      <div className="space-y-3">
        <form className="card-soft space-y-2" onSubmit={(e) => { e.preventDefault(); if (nom.trim()) run(supabase.auth.updateUser({ data: { nom: nom.trim().slice(0, 40) } }), "Nom mis à jour."); }}>
          <label className="text-sm font-semibold">Nom de profil</label>
          <input className="input" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={40} />
          <button className="btn-primary w-full">Enregistrer le nom</button>
        </form>
        <form className="card-soft space-y-2" onSubmit={(e) => { e.preventDefault(); const email = id.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr("Entre une adresse e-mail valide (ex : awa@gmail.com)."); run(supabase.auth.updateUser({ email }), "Un e-mail de confirmation vient d'être envoyé : ouvre le lien qu'il contient pour valider ta nouvelle adresse."); }}>
          <label className="text-sm font-semibold">Adresse e-mail</label>
          <input className="input" type="email" inputMode="email" autoComplete="email" value={id} onChange={(e) => setId(e.target.value)} />
          <button className="btn-primary w-full">Changer l'adresse e-mail</button>
        </form>
        <form className="card-soft space-y-2" onSubmit={(e) => { e.preventDefault(); if (mdp.length < 6) return setErr("6 caractères minimum"); run(supabase.auth.updateUser({ password: mdp }), "Mot de passe changé."); setMdp(""); }}>
          <label className="text-sm font-semibold">Nouveau mot de passe</label>
          <input className="input" type="password" value={mdp} onChange={(e) => setMdp(e.target.value)} autoComplete="new-password" />
          <button className="btn-primary w-full">Changer le mot de passe</button>
        </form>
        {msg && <p className="text-sm font-medium text-primary">{msg}</p>}
        {err && <p className="text-sm text-destructive">{err}</p>}
      </div>
    </AppShell>
  );
}
