import { messageClair } from "@/lib/erreurs";
import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import type { EmailOtpType } from "@supabase/supabase-js";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/confirmation")({
  head: () => ({ meta: [
    { title: "Confirmation de l'e-mail — RéviseBF" },
    { name: "description", content: "Confirmation de ton adresse e-mail pour ton compte RéviseBF." },
    { property: "og:title", content: "Confirmation de l'e-mail — RéviseBF" },
    { property: "og:description", content: "Ton compte RéviseBF est en cours de confirmation." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    NOINDEX,
  ] }),
  component: ConfirmationPage,
});

function ConfirmationPage() {
  const [etat, setEtat] = useState<"load" | "ok" | "err">("load");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      const url = new URL(window.location.href);
      const hash = new URLSearchParams(url.hash.slice(1));
      const errDesc = url.searchParams.get("error_description") || hash.get("error_description");
      if (errDesc) { setMsg(errDesc); return setEtat("err"); }
      const code = url.searchParams.get("code");
      const tokenHash = url.searchParams.get("token_hash");
      const type = url.searchParams.get("type") as EmailOtpType | null;
      let error = null;
      if (code) ({ error } = await supabase.auth.exchangeCodeForSession(code));
      else if (tokenHash && type) ({ error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
      if (error) { setMsg(messageClair(error)); return setEtat("err"); }
      const { data } = await supabase.auth.getSession();
      if (data.session || hash.get("access_token")) return setEtat("ok");
      setMsg("Le lien est invalide ou a expiré.");
      setEtat("err");
    })();
  }, []);

  return (
    <AppShell>
      <div className="card-soft mx-auto max-w-sm space-y-4 text-center">
        {etat === "load" && <><Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" /><p>Vérification en cours…</p></>}
        {etat === "ok" && <>
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
          <h1 className="font-display text-2xl font-bold">E-mail confirmé !</h1>
          <p className="text-sm text-muted-foreground">Ton compte est activé. Bonne révision !</p>
          <Link to="/" className="btn-primary w-full">Commencer</Link>
        </>}
        {etat === "err" && <>
          <XCircle className="mx-auto h-12 w-12 text-destructive" />
          <h1 className="font-display text-2xl font-bold">Confirmation impossible</h1>
          <p className="text-sm text-muted-foreground">{msg}</p>
          <Link to="/auth" search={{ next: "/" }} className="btn-primary w-full">Retour à la connexion</Link>
        </>}
      </div>
    </AppShell>
  );
}
