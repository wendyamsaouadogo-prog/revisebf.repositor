import { messageClair } from "@/lib/erreurs";
import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { useAntiSpam } from "@/components/AntiSpam";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { identifiantVersEmail } from "@/lib/auth";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({ next: typeof s["next"] === "string" && s["next"].startsWith("/") ? (s["next"] as string) : "/" }),
  head: () => ({ meta: [
    { title: "Connexion — RéviseBF" },
    { name: "description", content: "Connecte-toi ou crée ton compte RéviseBF avec ton adresse e-mail." },
    { property: "og:title", content: "Connexion — RéviseBF" },
    { property: "og:description", content: "Crée ton compte pour jouer en duel avec tes amis." },
    NOINDEX,
  ] }),
  component: AuthPage,
});

const schema = z.object({
  id: z.string().trim().min(3, "Entre ton adresse e-mail").email("Entre une adresse e-mail valide (ex : awa@gmail.com)").max(255),
  mdp: z.string().min(6, "6 caractères minimum").max(72),
});

function AuthPage() {
  const { next } = Route.useSearch();
  const nav = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [nom, setNom] = useState(""); const [id, setId] = useState(""); const [mdp, setMdp] = useState("");
  const [err, setErr] = useState(""); const [load, setLoad] = useState(false);
  const antiSpam = useAntiSpam();

  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const p = schema.safeParse({ id, mdp });
    if (!p.success) return setErr(p.error.issues[0]!.message);
    const email = identifiantVersEmail(id);
    if (!email) return setErr("Identifiant invalide");
    if (mode === "up" && !nom.trim()) return setErr("Entre ton nom");
    if (mode === "up" && antiSpam.suspect()) return setErr("Patiente une seconde, puis réessaie.");
    setLoad(true);
    const r = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password: mdp })
      : await supabase.auth.signUp({ email, password: mdp, options: { emailRedirectTo: `${window.location.origin}/confirmation`, data: { nom: nom.trim().slice(0, 40) } } });
    setLoad(false);
    if (r.error) return setErr(r.error.message.includes("Invalid") ? "Identifiant ou mot de passe incorrect." : r.error.message.includes("not confirmed") ? "Confirme d'abord ton e-mail (vérifie ta boîte mail)." : r.error.message.includes("registered") ? "Ce compte existe déjà, connecte-toi." : messageClair(r.error.message));
    if (!r.data.session) { setMode("in"); return setErr("Compte créé ! Ouvre le lien de confirmation reçu par e-mail, puis connecte-toi."); }
    nav({ to: next });
  };

  return (
    <AppShell>
      <div className="card-soft mx-auto max-w-sm space-y-4">
        <h1 className="font-display text-2xl font-bold">{mode === "in" ? "Connexion" : "Créer un compte"}</h1>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setMode("in")} className={mode === "in" ? "pill pill-on" : "pill"}>Se connecter</button>
          <button onClick={() => setMode("up")} className={mode === "up" ? "pill pill-on" : "pill"}>S'inscrire</button>
        </div>
        <form onSubmit={go} className="space-y-3">
          {antiSpam.champ}
          {mode === "up" && <input className="input" placeholder="Ton nom (ex : Awa)" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={40} />}
          <input className="input" type="email" inputMode="email" placeholder="Ton adresse e-mail" value={id} onChange={(e) => setId(e.target.value)} autoComplete="email" />
          <input className="input" type="password" placeholder="Mot de passe" value={mdp} onChange={(e) => setMdp(e.target.value)} autoComplete={mode === "in" ? "current-password" : "new-password"} />
          {err && <p className="text-sm text-destructive">{err}</p>}
          <button disabled={load} className="btn-primary w-full">{load ? "Patiente…" : mode === "in" ? "Se connecter" : "Créer mon compte"}</button>
        </form>
        {mode === "in" && <Link to="/mot-de-passe-oublie" className="block text-sm text-primary underline">Mot de passe oublié ?</Link>}
        <p className="text-xs text-muted-foreground">{mode === "up" ? "Après l'inscription, tu reçois un e-mail de confirmation : ouvre le lien qu'il contient, puis connecte-toi. Pense à vérifier ton dossier spam." : "Pas encore de compte ? Appuie sur « S'inscrire » : une adresse e-mail est nécessaire."}</p>
      </div>
    </AppShell>
  );
}
