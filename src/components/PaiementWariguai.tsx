import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Loader2, Lock, ShieldCheck } from "lucide-react";
import { msg } from "@/lib/admin";
import { formaterFCFA } from "@/lib/abonnement";
import { creerPaiement, verifierPaiement } from "@/lib/wariguai.functions";

type Offre = "sujets" | "pro";

/** Choix de la formule et paiement Wariguai. Les prix reçus sont ceux fixés par l'équipe (0 = pas encore défini). */
export function PaiementWariguai({ offre, mensuel, annuel, actif, onPaye }: {
  offre: Offre; mensuel: number; annuel: number; actif: boolean; onPaye: () => Promise<void>;
}) {
  const [plan, setPlan] = useState<"mensuel" | "annuel">("annuel");
  const [accord, setAccord] = useState(false);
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
    const q = new URLSearchParams(window.location.search);
    const id = q.get("paiement");
    // Chaque bloc ne traite que ses propres paiements (élève ou professionnel).
    if (id && (q.get("offre") === "pro") === (offre === "pro")) { setRetour(id); void verifier(id); }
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
        {(["mensuel", "annuel"] as const).map((p) => {
          const montant = p === "annuel" ? annuel : mensuel;
          return (
            <button key={p} type="button" role="radio" aria-checked={plan === p} onClick={() => setPlan(p)}
              className={`rounded-2xl border-2 bg-card p-4 text-left transition ${plan === p ? "border-primary ring-2 ring-primary/30" : "border-border"}`}>
              <span className="flex justify-between text-sm font-bold">{p === "annuel" ? "Annuel · 365 jours" : "Mensuel · 30 jours"}{plan === p && <Check className="h-4 w-4 text-primary" />}</span>
              <span className="mt-1 block text-2xl font-extrabold text-primary">{montant > 0 ? formaterFCFA(montant) : "Bientôt"}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
        <h3 className="text-sm font-bold">Comment payer avec Wariguai ?</h3>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>Choisis ta formule, coche la case, puis appuie sur <b>Payer</b>.</li>
          <li>La page sécurisée de Wariguai s'ouvre : choisis ton moyen de paiement et entre les informations demandées.</li>
          <li>Valide comme la page l'indique. Si un code de validation (OTP) Orange Money est demandé, compose <b>*144*4*6*montant#</b> en remplaçant « montant » par le prix affiché.</li>
          <li>Tu reviens ensuite sur RéviseBF : ton abonnement s'active automatiquement, sans envoyer de capture.</li>
        </ol>
        <p className="mt-2 text-xs text-muted-foreground">Ne donne jamais ton code secret (PIN) à quelqu'un. Si tu as payé mais que rien ne change, appuie sur « Vérifier à nouveau » ou contacte-nous depuis la page <Link to="/aide" className="font-semibold text-primary underline">Aide</Link>.</p>
      </div>

      <label className="flex items-start gap-2 text-xs leading-relaxed">
        <input type="checkbox" className="mt-0.5" checked={accord} onChange={(e) => setAccord(e.target.checked)} />
        <span>J'accepte les <Link to="/conditions" className="font-semibold text-primary underline">conditions d'utilisation</Link> et je demande l'accès immédiat : je sais que je ne pourrai plus me rétracter une fois le service commencé. Si je suis mineur, un parent ou tuteur est d'accord.</span>
      </label>
      <button type="button" onClick={() => void payer()} disabled={occupe || !accord || prix <= 0} className="btn-primary w-full disabled:opacity-50">
        {occupe ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} {occupe ? "Ouverture du paiement…" : prix > 0 ? `Payer ${formaterFCFA(prix)}` : "Paiement bientôt disponible"}
      </button>
      {info && <p role="status" className="text-sm font-semibold text-primary">{info}</p>}
      {retour && <button type="button" onClick={() => void verifier(retour)} className="btn-ghost w-full">Vérifier à nouveau</button>}
      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Paiement sécurisé par Wariguai, activation automatique.</p>
    </div>
  );
}
