import { messageClair } from "@/lib/erreurs";
import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/mot-de-passe-oublie")({
  head: () => ({ meta: [
    { title: "Mot de passe oublié — RéviseBF" },
    { name: "description", content: "Reçois un lien par e-mail pour réinitialiser ton mot de passe RéviseBF." },
    { property: "og:title", content: "Mot de passe oublié — RéviseBF" },
    { property: "og:description", content: "Réinitialise ton mot de passe RéviseBF." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    NOINDEX,
  ] }),
  component: OubliPage,
});

function OubliPage() {
  const [email, setEmail] = useState("");
  const [err, setErr] = useState(""); const [ok, setOk] = useState(false); const [load, setLoad] = useState(false);

  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setErr("Entre une adresse e-mail valide.");
    setLoad(true);
    const { error } = await supabase.auth.resetPasswordForEmail(v, { redirectTo: `${window.location.origin}/reset-password` });
    setLoad(false);
    if (error) return setErr(messageClair(error));
    setOk(true);
  };

  return (
    <AppShell>
      <div className="card-soft mx-auto max-w-sm space-y-4">
        <h1 className="font-display text-2xl font-bold">Mot de passe oublié</h1>
        {ok ? (
          <p className="text-sm">Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé. Vérifie ta boîte mail (et les spams).</p>
        ) : (
          <form onSubmit={go} className="space-y-3">
            <input className="input" type="email" placeholder="Ton adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button disabled={load} className="btn-primary w-full">{load ? "Envoi…" : "Envoyer le lien"}</button>
          </form>
        )}
        <p className="text-xs text-muted-foreground">Tu ne reçois rien ? Vérifie ton dossier spam, ou contacte l'équipe ReviseBF depuis la page Aide.</p>
        <Link to="/auth" search={{ next: "/" }} className="text-sm text-primary underline">Retour à la connexion</Link>
      </div>
    </AppShell>
  );
}
