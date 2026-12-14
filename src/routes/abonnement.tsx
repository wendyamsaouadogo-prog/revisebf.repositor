import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Bot, Check, Clock, Copy, Crown, FileText, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { msg } from "@/lib/admin";
import { demanderAbonnement, dureeJours, formaterFCFA, nomPlan, useAcces, type Plan } from "@/lib/abonnement";
import { NavSujets, PorteSujets } from "@/components/sujets/Porte";

export const Route = createFileRoute("/abonnement")({
  head: () => ({ meta: [
    { title: "Abonnement Premium — RéviseBF" },
    { name: "description", content: "Passe à RéviseBF Premium : tous les sujets, les corrigés et l'Espace IA." },
    NOINDEX,
  ] }),
  component: AbonnementPage,
});

function AbonnementPage() {
  return (
    <PorteSujets titre="Premium" icone={<Crown className="h-6 w-6 text-primary" />} chemin="/abonnement"
      intro="Tous les sujets, les corrigés et l'Espace IA, sans limite de curiosité.">
      {(user) => (<><NavSujets actif="abonnement" /><Contenu userId={user.id} /></>)}
    </PorteSujets>
  );
}

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—");
const DEGRADE = { background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" };

type Moyen = "orange" | "moov";

function Contenu({ userId }: { userId: string }) {
  const etat = useAcces(userId);
  const [choix, setChoix] = useState<Plan | null>(null);
  const [moyen, setMoyen] = useState<Moyen>("orange");
  const [copie, setCopie] = useState(false);
  const [reference, setReference] = useState("");
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [occupe, setOccupe] = useState(false);

  if (etat.chargement) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (etat.erreur) return <p className="card-soft text-sm text-destructive">{etat.erreur} — vérifie que supabase-sujets-v1.sql a bien été exécuté.</p>;

  const { tarifs, actif, enAttente } = etat;
  const prix = (p: Plan) => (p === "annuel" ? tarifs.prixAnnuel : tarifs.prixMensuel);
  const economie = tarifs.prixMensuel * 12 - tarifs.prixAnnuel;
  const parMois = Math.round(tarifs.prixAnnuel / 12);
  const joursRestants = actif?.fin ? Math.max(0, Math.ceil((new Date(actif.fin).getTime() - Date.now()) / 86_400_000)) : 0;
  const numero = moyen === "orange" ? tarifs.orangeNumero : tarifs.moovNumero;
  const nomMoyen = moyen === "orange" ? "Orange Money" : "Moov Money";

  const copier = async () => {
    await navigator.clipboard?.writeText(numero.replace(/\s+/g, "")).catch(() => {});
    setCopie(true); setTimeout(() => setCopie(false), 2000);
  };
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

  const avantages = [
    { Icone: FileText, titre: "Tous les sujets", texte: "BEPC et Bac, exercices et corrigés détaillés." },
    { Icone: Bot, titre: "Espace IA", texte: `Jusqu'à ${tarifs.iaLimite} questions par jour, guidé pas à pas.` },
    { Icone: Zap, titre: "Activation rapide", texte: "Ton accès est ouvert dès que le paiement est vérifié." },
    { Icone: ShieldCheck, titre: "Cours toujours ouverts", texte: "Les cours en ligne restent accessibles à tous." },
  ];

  return (
    <div className="space-y-5">
      {/* Bandeau Premium */}
      <div className="relative overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-lg" style={DEGRADE}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-12 right-10 h-28 w-28 rounded-full bg-white/10" />
        <p className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider"><Crown className="h-3.5 w-3.5" /> RéviseBF Premium</p>
        {actif ? (
          <>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight">Abonnement {nomPlan(actif.plan).toLowerCase()} actif</h2>
            <p className="mt-1 flex items-center gap-2 text-sm opacity-90"><BadgeCheck className="h-4 w-4" /> Valable jusqu'au {date(actif.fin)} · {joursRestants} jour{joursRestants > 1 ? "s" : ""} restant{joursRestants > 1 ? "s" : ""}</p>
          </>
        ) : !tarifs.obligatoire ? (
          <>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight">Accès libre pour le lancement</h2>
            <p className="mt-1 text-sm opacity-90">Tous les sujets et l'Espace IA sont ouverts à tout le monde pour le moment.</p>
          </>
        ) : etat.acces ? (
          <>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight">Accès complet</h2>
            <p className="mt-1 text-sm opacity-90">Ton compte a un accès complet aux sujets et à l'Espace IA.</p>
          </>
        ) : (
          <>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight">Révise plus vite, réussis mieux</h2>
            <p className="mt-1 text-sm opacity-90">Débloque tous les sujets, les corrigés et ton assistant IA personnel.</p>
          </>
        )}
      </div>

      {/* Avantages */}
      <div className="grid grid-cols-2 gap-3">
        {avantages.map(({ Icone, titre, texte }) => (
          <div key={titre} className="feature-card !p-3.5">
            <span className="icon-badge tone-green h-9 w-9"><Icone className="h-4 w-4" /></span>
            <p className="mt-2 font-display text-sm font-bold leading-tight">{titre}</p>
            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{texte}</p>
          </div>
        ))}
      </div>

      {ok && <p className="card-soft text-sm font-semibold text-primary">{ok}</p>}

      {enAttente ? (
        <div className="card-soft space-y-1">
          <p className="flex items-center gap-2 font-semibold"><Clock className="h-5 w-5 text-primary" /> Paiement en cours de vérification</p>
          <p className="text-sm text-muted-foreground">Abonnement {nomPlan(enAttente.plan).toLowerCase()} · {formaterFCFA(enAttente.montant ?? prix(enAttente.plan))} · référence « {enAttente.reference} » · envoyée le {date(enAttente.created_at)}.</p>
          <p className="text-xs text-muted-foreground">Un problème ? <Link to="/aide" className="font-semibold text-primary underline">Contacte-nous</Link>.</p>
        </div>
      ) : (
        <>
          <h2 className="font-display text-lg font-bold">{actif ? "Renouveler mon abonnement" : "Choisis ta formule"}</h2>
          <div className="grid grid-cols-2 gap-3">
            {(["mensuel", "annuel"] as const).map((p) => {
              const vedette = p === "annuel" && economie > 0;
              return (
                <button key={p} type="button" onClick={() => { setChoix(p); setErr(""); setOk(""); }}
                  className={`relative rounded-2xl border bg-card p-4 pt-5 text-left transition hover:-translate-y-0.5 ${choix === p ? "border-primary ring-2 ring-primary" : vedette ? "border-primary/50" : "border-border"}`}
                  style={{ boxShadow: "var(--shadow-soft)" }}>
                  {vedette && <span className="absolute -top-2.5 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground" style={DEGRADE}>Le plus avantageux</span>}
                  <span className="block font-display font-semibold">{nomPlan(p)}</span>
                  <span className="mt-1 block font-display text-2xl font-bold text-primary">{formaterFCFA(prix(p))}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{p === "annuel" ? `soit ≈ ${formaterFCFA(parMois)} / mois` : `${dureeJours(p)} jours`}</span>
                  {vedette && <span className="mt-2 inline-block rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">Économise {formaterFCFA(economie)}</span>}
                  {choix === p && <Check className="absolute right-3 top-3 h-5 w-5 rounded-full bg-primary p-1 text-primary-foreground" />}
                </button>
              );
            })}
          </div>

          {choix && (
            <div className="card-soft space-y-4">
              <p className="font-display text-base font-bold">Paiement · {nomPlan(choix)} · {formaterFCFA(prix(choix))}</p>

              <div className="grid grid-cols-2 gap-2">
                {(["orange", "moov"] as const).map((m) => (
                  <button key={m} type="button" onClick={() => { setMoyen(m); setCopie(false); }} className={`pill text-center ${moyen === m ? "pill-on" : ""}`}>{m === "orange" ? "Orange Money" : "Moov Money"}</button>
                ))}
              </div>

              {numero ? (
                <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 text-center">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Envoie {formaterFCFA(prix(choix))} par {nomMoyen} au</p>
                  <p className="mt-1 font-display text-3xl font-bold tracking-wide text-primary">{numero}</p>
                  {tarifs.titulaire && <p className="text-xs text-muted-foreground">Au nom de {tarifs.titulaire}</p>}
                  <button type="button" onClick={() => void copier()} className="btn-ghost mt-3 !py-2 text-xs">{copie ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copie ? "Numéro copié" : "Copier le numéro"}</button>
                </div>
              ) : (
                <p className="rounded-2xl border border-border bg-background p-4 text-center text-sm text-muted-foreground">{nomMoyen} sera bientôt disponible. Utilise l'autre moyen de paiement.</p>
              )}

              <ol className="space-y-2 text-sm">
                {["Envoie le montant exact au numéro ci-dessus.", "Note la référence de la transaction reçue par SMS.", "Entre-la ci-dessous et envoie ta demande."].map((t, i) => (
                  <li key={t} className="flex items-start gap-3"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">{i + 1}</span><span>{t}</span></li>
                ))}
              </ol>
              {tarifs.instructions && <p className="whitespace-pre-wrap text-xs text-muted-foreground">{tarifs.instructions}</p>}

              <input className="input" placeholder="Référence de la transaction" value={reference} onChange={(e) => setReference(e.target.value)} />
              {err && <p className="text-sm text-destructive">{err}</p>}
              <button onClick={() => void envoyer()} disabled={occupe || !numero} className="btn-primary w-full"><Sparkles className="h-4 w-4" /> {occupe ? "Envoi…" : "J'ai payé, envoyer ma demande"}</button>
              <p className="text-center text-[11px] text-muted-foreground">Chaque paiement est vérifié avant l'activation.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
