import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Camera, Check, Clock, Copy, Crown, Sparkles, X } from "lucide-react";
import { msg } from "@/lib/admin";
import { formaterFCFA, nomPlan, dureeJours, type Plan } from "@/lib/abonnement";
import { demanderAbonnementPro, type EtatAccesPro } from "@/lib/services";

const DEGRADE = { background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" };
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—");
type Moyen = "orange" | "moov";

/** Premium professionnel : formules, paiement Mobile Money, état de l'abonnement. Tarifs séparés de ceux des élèves. */
export function BlocAbonnementPro({ userId, etat }: { userId: string; etat: EtatAccesPro }) {
  const [choix, setChoix] = useState<Plan | null>(null);
  const [moyen, setMoyen] = useState<Moyen>("orange");
  const [copie, setCopie] = useState(false);
  const [reference, setReference] = useState("");
  const [capture, setCapture] = useState<File | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const fichierRef = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    if (!capture) { setApercu(null); return; }
    const url = URL.createObjectURL(capture); setApercu(url);
    return () => URL.revokeObjectURL(url);
  }, [capture]);

  const { tarifs, pro, actif, enAttente } = etat;
  const prix = (p: Plan) => (p === "annuel" ? pro.prixAnnuel : pro.prixMensuel);
  const economie = pro.prixMensuel * 12 - pro.prixAnnuel;
  const numero = moyen === "orange" ? tarifs.orangeNumero : tarifs.moovNumero;
  const nomMoyen = moyen === "orange" ? "Orange Money" : "Moov Money";
  const joursRestants = actif?.fin ? Math.max(0, Math.ceil((new Date(actif.fin).getTime() - Date.now()) / 86_400_000)) : 0;

  const copier = async () => {
    await navigator.clipboard?.writeText(numero.replace(/\s+/g, "")).catch(() => {});
    setCopie(true); setTimeout(() => setCopie(false), 2000);
  };
  const choisirCapture = (f: File | undefined) => {
    setErr("");
    if (!f) return;
    if (!f.type.startsWith("image/")) return setErr("Choisis une image (capture d'écran ou photo de ton paiement).");
    if (f.size > 15 * 1024 * 1024) return setErr("Image trop lourde. Choisis une capture d'écran plus légère.");
    setCapture(f);
  };
  const envoyer = async () => {
    if (!choix) return;
    setErr(""); setOk(""); setOccupe(true);
    try {
      await demanderAbonnementPro(userId, choix, prix(choix), reference, capture);
      setReference(""); setCapture(null); setChoix(null);
      setOk("Demande envoyée ✅ L'équipe ReviseBF vérifie ton paiement et active ton Premium professionnel.");
      await etat.recharger();
    } catch (e) { setErr(msg(e)); } finally { setOccupe(false); }
  };

  return (
    <section className="theme-premium space-y-5 rounded-3xl border border-border bg-background p-4">
      <div className="relative overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-lg" style={DEGRADE}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15" />
        <p className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider"><Crown className="h-3.5 w-3.5" /> Premium professionnel</p>
        {actif ? (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Premium professionnel {nomPlan(actif.plan).toLowerCase()} actif</h2>
            <p className="relative mt-1.5 flex items-center gap-2 text-sm leading-relaxed opacity-95"><BadgeCheck className="h-4 w-4 shrink-0" /> Valable jusqu'au {date(actif.fin)} · {joursRestants} jour{joursRestants > 1 ? "s" : ""} restant{joursRestants > 1 ? "s" : ""}</p>
          </>
        ) : (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Présente-toi aux élèves de RéviseBF</h2>
            <p className="relative mt-1.5 text-sm leading-relaxed opacity-95">Professeur à domicile, librairie ou lieu de cours d'appui : publie ta fiche et reçois des demandes d'élèves, transmises par l'équipe ReviseBF.</p>
          </>
        )}
      </div>

      {ok && <p className="card-soft text-sm font-semibold text-primary">{ok}</p>}

      {enAttente ? (
        <div className="card-soft space-y-1.5">
          <p className="flex items-center gap-2 font-display font-bold"><Clock className="h-5 w-5 text-primary" /> Paiement en cours de vérification</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Premium professionnel {nomPlan(enAttente.plan).toLowerCase()} · {formaterFCFA(enAttente.montant ?? prix(enAttente.plan))}
            {enAttente.reference ? ` · référence « ${enAttente.reference} »` : ""}{enAttente.capture ? " · capture d'écran envoyée" : ""} · envoyée le {date(enAttente.created_at)}.
          </p>
          <p className="text-xs text-muted-foreground">Un problème ? <Link to="/aide" className="font-semibold text-primary underline">Contacte l'équipe ReviseBF</Link>.</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            <h2 className="font-display text-lg font-extrabold tracking-tight">{actif ? "Renouveler mon Premium professionnel" : "Étape 1 · Choisis ta formule"}</h2>
            <div role="radiogroup" aria-label="Formule Premium professionnel" className="grid grid-cols-2 gap-3">
              {(["mensuel", "annuel"] as const).map((p) => {
                const vedette = p === "annuel" && economie > 0;
                const choisi = choix === p;
                return (
                  <button key={p} type="button" role="radio" aria-checked={choisi} onClick={() => { setChoix(p); setErr(""); setOk(""); setTimeout(() => document.getElementById("paiement-pro")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80); }}
                    className={`relative flex flex-col rounded-2xl border-2 bg-card p-4 pt-5 text-left transition hover:-translate-y-0.5 active:scale-[0.98] ${choisi ? "border-primary bg-primary/5 ring-2 ring-primary/40" : vedette ? "border-primary/50" : "border-border"}`}
                    style={{ boxShadow: "var(--shadow-soft)" }}>
                    {vedette && <span className="absolute -top-2.5 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground" style={DEGRADE}>Le plus avantageux</span>}
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold">{nomPlan(p)}</span>
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${choisi ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 bg-card"}`}>{choisi && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}</span>
                    </span>
                    <span className="prix mt-1 block text-2xl font-extrabold text-primary">{formaterFCFA(prix(p))}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{dureeJours(p)} jours</span>
                    {vedette && <span className="mt-2 inline-block self-start rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">Économise {formaterFCFA(economie)}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {choix && (
            <div id="paiement-pro" className="card-soft scroll-mt-20 space-y-4">
              <p className="font-display text-base font-extrabold tracking-tight">Étape 2 · Paiement · {nomPlan(choix)} · {formaterFCFA(prix(choix))}</p>
              <div className="grid grid-cols-2 gap-2">
                {(["orange", "moov"] as const).map((m) => (
                  <button key={m} type="button" onClick={() => { setMoyen(m); setCopie(false); }} className={`pill text-center ${moyen === m ? "pill-on" : ""}`}>{m === "orange" ? "Orange Money" : "Moov Money"}</button>
                ))}
              </div>
              {numero ? (
                <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 text-center">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Envoie {formaterFCFA(prix(choix))} par {nomMoyen} au</p>
                  <p className="prix mt-1 text-3xl font-extrabold text-primary">{numero}</p>
                  {tarifs.titulaire && <p className="text-xs text-muted-foreground">Au nom de {tarifs.titulaire}</p>}
                  <button type="button" onClick={() => void copier()} className="btn-ghost mt-3 !py-2 text-xs">{copie ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copie ? "Numéro copié" : "Copier le numéro"}</button>
                </div>
              ) : (
                <p className="rounded-2xl border border-border bg-background p-4 text-center text-sm text-muted-foreground">{nomMoyen} sera bientôt disponible. Utilise l'autre moyen de paiement.</p>
              )}
              <p className="text-xs leading-relaxed text-muted-foreground">Envoie le montant exact. Tu reçois ensuite un SMS de confirmation, avec un code unique (la « référence »). Ne donne jamais ton code secret (PIN) Mobile Money.</p>

              <label className="block text-sm font-semibold" htmlFor="ref-paiement-pro">Référence de la transaction</label>
              <input id="ref-paiement-pro" className="input" placeholder="Ex : PP240615.1432.B58210" value={reference} onChange={(e) => setReference(e.target.value)} autoCapitalize="characters" autoComplete="off" />
              <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" /></div>
              <input ref={fichierRef} type="file" accept="image/*" className="hidden" onChange={(e) => { choisirCapture(e.target.files?.[0]); e.target.value = ""; }} />
              {apercu ? (
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-background p-2">
                  <img src={apercu} alt="Aperçu de ta capture d'écran" className="h-20 w-16 rounded-xl border border-border object-cover" />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="flex items-center gap-1 font-semibold text-primary"><Check className="h-4 w-4" /> Capture ajoutée</p>
                    <p className="truncate text-muted-foreground">{capture?.name}</p>
                  </div>
                  <button type="button" onClick={() => setCapture(null)} aria-label="Retirer la capture" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-card"><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <button type="button" onClick={() => fichierRef.current?.click()} className="btn-ghost w-full border-dashed !py-4"><Camera className="h-5 w-5 text-primary" /> Ajouter une capture d'écran</button>
              )}
              {tarifs.instructions && <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{tarifs.instructions}</p>}
              {err && <p className="text-sm font-medium text-destructive">{err}</p>}
              <button onClick={() => void envoyer()} disabled={occupe || !numero || (!reference.trim() && !capture)} className="btn-primary w-full"><Sparkles className="h-4 w-4" /> {occupe ? "Envoi…" : "J'ai payé, envoyer ma demande"}</button>
              <p className="text-center text-[11px] leading-relaxed text-muted-foreground">Chaque paiement est vérifié par l'équipe ReviseBF avant l'activation.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
