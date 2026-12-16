import { messageClair } from "@/lib/erreurs";
import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [
    { title: "Nouveau mot de passe — RéviseBF" },
    { name: "description", content: "Choisis un nouveau mot de passe pour ton compte RéviseBF." },
    { property: "og:title", content: "Nouveau mot de passe — RéviseBF" },
    { property: "og:description", content: "Définis ton nouveau mot de passe RéviseBF." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    NOINDEX,
  ] }),
  component: ResetPage,
});

function ResetPage() {
  const nav = useNavigate();
  const [pret, setPret] = useState(false);
  const [mdp, setMdp] = useState(""); const [mdp2, setMdp2] = useState("");
  const [err, setErr] = useState(""); const [ok, setOk] = useState(false); const [load, setLoad] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((e, s) => { if (e === "PASSWORD_RECOVERY" || s) setPret(true); });
    (async () => {
      const code = new URL(window.location.href).searchParams.get("code");
      if (code) await supabase.auth.exchangeCodeForSession(code);
      const { data: s } = await supabase.auth.getSession();
      if (s.session) setPret(true);
      else setTimeout(() => setErr((v) => v || "Lien invalide ou expiré. Redemande un lien."), 2500);
    })();
    return () => data.subscription.unsubscribe();
  }, []);

  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (mdp.length < 6) return setErr("6 caractères minimum.");
    if (mdp !== mdp2) return setErr("Les deux mots de passe ne correspondent pas.");
    setLoad(true);
    const { error } = await supabase.auth.updateUser({ password: mdp });
    setLoad(false);
    if (error) return setErr(messageClair(error));
    setOk(true);
    setTimeout(() => nav({ to: "/" }), 1500);
  };

  return (
    <AppShell>
      <div className="card-soft mx-auto max-w-sm space-y-4">
        <h1 className="font-display text-2xl font-bold">Nouveau mot de passe</h1>
        {ok ? <p className="text-sm">Mot de passe modifié ✅ Redirection…</p> : pret ? (
          <form onSubmit={go} className="space-y-3">
            <input className="input" type="password" placeholder="Nouveau mot de passe" value={mdp} onChange={(e) => setMdp(e.target.value)} autoComplete="new-password" />
            <input className="input" type="password" placeholder="Confirme le mot de passe" value={mdp2} onChange={(e) => setMdp2(e.target.value)} autoComplete="new-password" />
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button disabled={load} className="btn-primary w-full">{load ? "Patiente…" : "Enregistrer"}</button>
          </form>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">{err || "Vérification du lien…"}</p>
            {err && <Link to="/mot-de-passe-oublie" className="btn-primary w-full">Redemander un lien</Link>}
          </>
        )}
      </div>
    </AppShell>
  );
}
