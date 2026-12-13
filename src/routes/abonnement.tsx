import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Clock, Crown } from "lucide-react";
import { msg } from "@/lib/admin";
import { demanderAbonnement, dureeJours, formaterFCFA, nomPlan, useAcces, type Plan } from "@/lib/abonnement";
import { NavSujets, PorteSujets } from "@/components/sujets/Porte";

export const Route = createFileRoute("/abonnement")({
  head: () => ({ meta: [
    { title: "Abonnement — RéviseBF" },
    { name: "description", content: "Abonne-toi pour accéder à tous les sujets, aux corrigés et à l'Espace IA." },
  ] }),
  component: AbonnementPage,
});

function AbonnementPage() {
  return (
    <PorteSujets titre="Abonnement" icone={<Crown className="h-6 w-6 text-primary" />} chemin="/abonnement"
      intro="Accède à tous les sujets, aux corrigés et à l'Espace IA.">
      {(user) => (<><NavSujets actif="abonnement" /><Contenu userId={user.id} /></>)}
    </PorteSujets>
  );
}

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—");

function Contenu({ userId }: { userId: string }) {
  const etat = useAcces(userId);
  const [choix, setChoix] = useState<Plan | null>(null);
  const [reference, setReference] = useState("");
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [occupe, setOccupe] = useState(false);

  if (etat.chargement) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (etat.erreur) return <p className="card-soft text-sm text-destructive">{etat.erreur} — vérifie que supabase-sujets-v1.sql a bien été exécuté.</p>;

  const { tarifs, actif, enAttente } = etat;
  const prix = (p: Plan) => (p === "annuel" ? tarifs.prixAnnuel : tarifs.prixMensuel);
  const economie = tarifs.prixMensuel * 12 - tarifs.prixAnnuel;
  const joursRestants = actif?.fin ? Math.max(0, Math.ceil((new Date(actif.fin).getTime() - Date.now()) / 86_400_000)) : 0;

  const envoyer = async () => {
    if (!choix) return;
    setErr(""); setOk(""); setOccupe(true);
    try {
      await demanderAbonnement(userId, choix, prix(choix), reference);
      setReference(""); setChoix(null);
      setOk("Demande envoyée ✅ Ton abonnement sera activé dès que le paiement sera vérifié.");
      await etat.recharger();
    } catch (e) { setErr(msg(e)); } finally { setOccupe(false); }
  };

  return (
    <div className="space-y-4">
      {actif ? (
        <div className="card-soft space-y-1">
          <p className="flex items-center gap-2 font-semibold text-primary"><BadgeCheck className="h-5 w-5" /> Abonnement {nomPlan(actif.plan).toLowerCase()} actif</p>
          <p className="text-sm text-muted-foreground">Valable jusqu'au {date(actif.fin)} ({joursRestants} jour{joursRestants > 1 ? "s" : ""} restant{joursRestants > 1 ? "s" : ""}).</p>
        </div>
      ) : !tarifs.obligatoire ? (
        <div className="card-soft space-y-1">
          <p className="flex items-center gap-2 font-semibold text-primary"><BadgeCheck className="h-5 w-5" /> Accès libre pour le moment</p>
          <p className="text-sm text-muted-foreground">Tous les sujets et l'Espace IA sont ouverts à tout le monde pendant la période de lancement.</p>
        </div>
      ) : etat.acces ? (
        <div className="card-soft space-y-1">
          <p className="flex items-center gap-2 font-semibold text-primary"><BadgeCheck className="h-5 w-5" /> Accès complet</p>
          <p className="text-sm text-muted-foreground">Ton compte a un accès complet aux sujets et à l'Espace IA.</p>
        </div>
      ) : (
        <div className="card-soft space-y-1">
          <p className="font-semibold">Tu n'as pas encore d'abonnement</p>
          <p className="text-sm text-muted-foreground">Les sujets d'essai gratuits restent lisibles. Abonne-toi pour tout débloquer.</p>
        </div>
      )}

      {ok && <p className="card-soft text-sm font-semibold text-primary">{ok}</p>}

      {enAttente ? (
        <div className="card-soft space-y-1">
          <p className="flex items-center gap-2 font-semibold"><Clock className="h-5 w-5 text-primary" /> Demande en cours de vérification</p>
          <p className="text-sm text-muted-foreground">Abonnement {nomPlan(enAttente.plan).toLowerCase()} · {formaterFCFA(enAttente.montant ?? prix(enAttente.plan))} · référence « {enAttente.reference} » · envoyée le {date(enAttente.created_at)}.</p>
          <p className="text-xs text-muted-foreground">Un problème ? <Link to="/aide" className="font-semibold text-primary underline">Contacte-nous</Link>.</p>
        </div>
      ) : (
        <>
          <h2 className="font-display text-base font-bold">{actif ? "Renouveler mon abonnement" : "Choisis ta formule"}</h2>
          <div className="grid grid-cols-2 gap-3">
            {(["mensuel", "annuel"] as const).map((p) => (
              <button key={p} type="button" onClick={() => { setChoix(p); setErr(""); setOk(""); }} className={`feature-card text-left ${choix === p ? "ring-2 ring-primary" : ""}`}>
                <span className="block font-display font-semibold">{nomPlan(p)}</span>
                <span className="mt-1 block font-display text-xl font-bold text-primary">{formaterFCFA(prix(p))}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{dureeJours(p)} jours</span>
                {p === "annuel" && economie > 0 && <span className="mt-2 inline-block rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">Économise {formaterFCFA(economie)}</span>}
              </button>
            ))}
          </div>
          {choix && (
            <div className="card-soft space-y-3">
              <p className="text-sm font-semibold">Abonnement {nomPlan(choix).toLowerCase()} : {formaterFCFA(prix(choix))}</p>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">{tarifs.instructions}</p>
              <input className="input" placeholder="Référence de la transaction" value={reference} onChange={(e) => setReference(e.target.value)} />
              {err && <p className="text-sm text-destructive">{err}</p>}
              <button onClick={() => void envoyer()} disabled={occupe} className="btn-primary w-full">{occupe ? "Envoi…" : "J'ai payé, envoyer ma demande"}</button>
            </div>
          )}
        </>
      )}
      <ul className="card-soft space-y-1.5 text-sm text-muted-foreground">
        <li>✔ Tous les sujets du BEPC et du Bac, les exercices et leurs corrigés</li>
        <li>✔ L'Espace IA pour comprendre et traiter un sujet pas à pas</li>
        <li>✔ Les cours en ligne restent accessibles comme avant</li>
      </ul>
    </div>
  );
}
