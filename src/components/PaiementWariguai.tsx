import { useEffect, useState } from "react";
import { Check, Loader2, Lock, ShieldCheck } from "lucide-react";
import { msg } from "@/lib/admin";
import { formaterFCFA } from "@/lib/abonnement";
import { creerPaiement, verifierPaiement } from "@/lib/wariguai.functions";

export function PaiementWariguai({ offre, mensuel, annuel, actif, onPaye }: {
  offre: "sujets" | "pro"; mensuel: number; annuel: number; actif: boolean; onPaye: () => Promise<void>;
}) {
  const [plan, setPlan] = useState<"mensuel" | "annuel">("annuel");
  const [occupe, setOccupe] = useState(false);
  const [info, setInfo] = useState("");
  const [retour, setRetour] = useState<string | null>(null);
  const prix = plan === "annuel" ? annuel : mensuel;

  const verifier = async (id: string) => {
    setInfo("Vérification de ton paiement…");
    try {
      const { statut } = await verifierPaiement({ data: { id } });
      if (statut === "paye") { setRetour(null); setInfo("Paiement confirmé ✅ Ton Premium est actif."); await onPaye(); }
      else if (statut === "echoue") { setRetour(null); setInfo("Le paiement n'a pas abouti. Tu peux réessayer."); }
      else setInfo("Paiement pas encore confirmé. Patiente un peu puis vérifie à nouveau.");
    } catch (e) { setInfo(msg(e)); }
  };
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("paiement");
    if (id) { setRetour(id); void verifier(id); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const payer = async () => {
    setOccupe(true); setInfo("");
    try { window.location.assign((await creerPaiement({ data: { offre, plan } })).url); }
    catch (e) { setInfo(msg(e)); setOccupe(false); }
  };

  return (
    <div id={offre === "pro" ? "paiement-pro" : "formules"} className="card-soft scroll-mt-20 space-y-4">
      <h2 className="font-display text-lg font-extrabold">{actif ? "Renouveler mon abonnement" : "Choisis ta formule"}</h2>
      <div role="radiogroup" aria-label="Formule" className="grid gap-3 sm:grid-cols-2">
        {(["mensuel", "annuel"] as const).map((p) => (
          <button key={p} type="button" role="radio" aria-checked={plan === p} onClick={() => setPlan(p)}
            className={`rounded-2xl border-2 bg-card p-4 text-left transition ${plan === p ? "border-primary ring-2 ring-primary/30" : "border-border"}`}>
            <span className="flex justify-between text-sm font-bold">{p === "annuel" ? "Annuel · 365 jours" : "Mensuel · 30 jours"}{plan === p && <Check className="h-4 w-4 text-primary" />}</span>
            <span className="mt-1 block text-2xl font-extrabold text-primary">{formaterFCFA(p === "annuel" ? annuel : mensuel)}</span>
          </button>
        ))}
      </div>
      <button type="button" onClick={() => void payer()} disabled={occupe} className="btn-primary w-full">
        {occupe ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} {occupe ? "Ouverture du paiement…" : `Payer ${formaterFCFA(prix)}`}
      </button>
      {info && <p role="status" className="text-sm font-semibold text-primary">{info}</p>}
      {retour && <button type="button" onClick={() => void verifier(retour)} className="btn-ghost w-full">Vérifier à nouveau</button>}
      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Paiement sécurisé par Wariguai, activation automatique.</p>
    </div>
  );
}
