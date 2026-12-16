import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Camera, Check, Clock, Copy, Crown, HelpCircle, ShieldCheck, Sparkles, X } from "lucide-react";
import { msg } from "@/lib/admin";
import { demanderAbonnement, dureeJours, formaterFCFA, nomPlan, useAcces, type Plan } from "@/lib/abonnement";
import { CartePremium } from "@/components/sujets/ComparatifOffres";

/** Bloc « Abonnement Premium » : comparaison Gratuit / Premium, formules, paiement, état de l'abonnement.
 *  Affiché sous Sujets, sous l'Espace IA et sur la page Abonnement. Toujours en couleur « or ». */
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—");
const DEGRADE = { background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" };
const MAX_CAPTURE_CHOISIE = 15 * 1024 * 1024; // avant réduction

type Moyen = "orange" | "moov";

export function BlocAbonnement({ userId, separe = true }: { userId: string; separe?: boolean }) {
  const etat = useAcces(userId);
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

  if (etat.chargement) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (etat.erreur) return <p className="card-soft text-sm text-destructive">{etat.erreur} — vérifie que supabase-sujets-v1.sql a bien été exécuté.</p>;

  const { tarifs, actif, enAttente } = etat;
  const libre = !tarifs.obligatoire;
  const prix = (p: Plan) => (p === "annuel" ? tarifs.prixAnnuel : tarifs.prixMensuel);
  const economie = tarifs.prixMensuel * 12 - tarifs.prixAnnuel;
  const parMois = Math.round(tarifs.prixAnnuel / 12);
  const joursRestants = actif?.fin ? Math.max(0, Math.ceil((new Date(actif.fin).getTime() - Date.now()) / 86_400_000)) : 0;
  const numero = moyen === "orange" ? tarifs.orangeNumero : tarifs.moovNumero;
  const nomMoyen = moyen === "orange" ? "Orange Money" : "Moov Money";
  const montantExemple = choix ? formaterFCFA(prix(choix)) : formaterFCFA(tarifs.prixMensuel);

  const versFormules = () => document.getElementById("formules")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const copier = async () => {
    await navigator.clipboard?.writeText(numero.replace(/\s+/g, "")).catch(() => {});
    setCopie(true); setTimeout(() => setCopie(false), 2000);
  };
  const choisirCapture = (f: File | undefined) => {
    setErr("");
    if (!f) return;
    if (!f.type.startsWith("image/")) return setErr("Choisis une image (capture d'écran ou photo de ton paiement).");
    if (f.size > MAX_CAPTURE_CHOISIE) return setErr("Image trop lourde. Choisis une capture d'écran plus légère.");
    setCapture(f);
  };
  const envoyer = async () => {
    if (!choix) return;
    setErr(""); setOk(""); setOccupe(true);
    try {
      await demanderAbonnement(userId, choix, prix(choix), reference, capture);
      setReference(""); setCapture(null); setChoix(null);
      setOk("Demande envoyée ✅ L'équipe ReviseBF vérifie ton paiement et active ton abonnement.");
      await etat.recharger();
    } catch (e) { setErr(msg(e)); } finally { setOccupe(false); }
  };

  const ctaPremium = actif ? (
    <button type="button" onClick={versFormules} className="btn-primary w-full"><Crown className="h-4 w-4" /> Renouveler</button>
  ) : enAttente ? (
    <span className="btn-ghost w-full opacity-80"><Clock className="h-4 w-4" /> Paiement en vérification</span>
  ) : libre ? (
    <span className="btn-ghost w-full opacity-80">Déjà ouvert à tous</span>
  ) : (
    <button type="button" onClick={versFormules} className="btn-primary w-full"><Crown className="h-4 w-4" /> Choisir ma formule</button>
  );

  return (
    <section id="premium" className={`theme-premium scroll-mt-20 space-y-5 rounded-3xl border border-border bg-background p-4 ${separe ? "mt-8" : ""}`}>
      {/* Bandeau Premium */}
      <div className="relative overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-lg" style={DEGRADE}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15" />
        <div className="pointer-events-none absolute -bottom-12 right-10 h-28 w-28 rounded-full bg-white/10" />
        <p className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider"><Crown className="h-3.5 w-3.5" /> RéviseBF Premium</p>
        {actif ? (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Abonnement {nomPlan(actif.plan).toLowerCase()} actif</h2>
            <p className="relative mt-1.5 flex items-center gap-2 text-sm leading-relaxed opacity-95"><BadgeCheck className="h-4 w-4 shrink-0" /> Valable jusqu'au {date(actif.fin)} · {joursRestants} jour{joursRestants > 1 ? "s" : ""} restant{joursRestants > 1 ? "s" : ""}</p>
          </>
        ) : libre ? (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Accès libre pour le lancement</h2>
            <p className="relative mt-1.5 text-sm leading-relaxed opacity-95">Tous les sujets et IA ReviseBF sont ouverts à tout le monde pour le moment.</p>
          </>
        ) : etat.acces ? (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Accès complet</h2>
            <p className="relative mt-1.5 text-sm leading-relaxed opacity-95">Ton compte a un accès complet aux sujets et à IA ReviseBF.</p>
          </>
        ) : (
          <>
            <h2 className="relative mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight">Révise plus vite, réussis mieux</h2>
            <p className="relative mt-1.5 text-sm leading-relaxed opacity-95">Débloque tous les sujets, les corrigés et ton assistant personnel IA ReviseBF.</p>
          </>
        )}
      </div>

      {/* Premium seul : la personne est déjà venue ici pour passer à Premium */}
      <div className="space-y-2">
        <h2 className="font-display text-lg font-extrabold tracking-tight">Ce que Premium t'apporte</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">Les sujets d'examen corrigés et IA ReviseBF te font gagner du temps et t'aident à comprendre tes erreurs, pour arriver prêt le jour de l'examen.</p>
      </div>
      <CartePremium tarifs={tarifs} plan={actif || (etat.acces && !libre) ? "premium" : null} libre={libre} cta={ctaPremium} />

      {ok && <p className="card-soft text-sm font-semibold text-primary">{ok}</p>}

      {enAttente ? (
        <div className="card-soft space-y-1.5">
          <p className="flex items-center gap-2 font-display font-bold"><Clock className="h-5 w-5 text-primary" /> Paiement en cours de vérification</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Abonnement {nomPlan(enAttente.plan).toLowerCase()} · {formaterFCFA(enAttente.montant ?? prix(enAttente.plan))}
            {enAttente.reference ? ` · référence « ${enAttente.reference} »` : ""}{enAttente.capture ? " · capture d'écran envoyée" : ""} · envoyée le {date(enAttente.created_at)}.
          </p>
          <p className="text-xs text-muted-foreground">Un problème ? <Link to="/aide" className="font-semibold text-primary underline">Contacte l'équipe ReviseBF</Link>.</p>
        </div>
      ) : (
        <>
          <div id="formules" className="scroll-mt-20 space-y-3">
            <h2 className="font-display text-lg font-extrabold tracking-tight">{actif ? "Renouveler mon abonnement" : "Étape 1 · Choisis ta formule"}</h2>
            <p className="flex items-center gap-2 text-sm font-semibold text-primary">
              <span className="relative flex h-2.5 w-2.5"><span className={`absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 ${choix ? "" : "animate-ping"}`} /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" /></span>
              {choix ? `Formule choisie : ${nomPlan(choix).toLowerCase()}. Tu peux en changer en touchant l'autre.` : "Touche une des deux formules pour la choisir."}
            </p>
            <div role="radiogroup" aria-label="Formule Premium" className="grid grid-cols-2 gap-3">
              {(["mensuel", "annuel"] as const).map((p) => {
                const vedette = p === "annuel" && economie > 0;
                const choisi = choix === p;
                return (
                  <button key={p} type="button" role="radio" aria-checked={choisi} onClick={() => { setChoix(p); setErr(""); setOk(""); setTimeout(() => document.getElementById("paiement")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80); }}
                    className={`relative flex flex-col rounded-2xl border-2 bg-card p-4 pt-5 text-left transition hover:-translate-y-0.5 active:scale-[0.98] ${choisi ? "border-primary bg-primary/5 ring-2 ring-primary/40" : vedette ? "border-primary/50" : "border-border"}`}
                    style={{ boxShadow: "var(--shadow-soft)" }}>
                    {vedette && <span className="absolute -top-2.5 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground" style={DEGRADE}>Le plus avantageux</span>}
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold">{nomPlan(p)}</span>
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${choisi ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 bg-card"}`}>{choisi && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}</span>
                    </span>
                    <span className="prix mt-1 block text-2xl font-extrabold text-primary">{formaterFCFA(prix(p))}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{p === "annuel" ? `soit ≈ ${formaterFCFA(parMois)} / mois` : `${dureeJours(p)} jours`}</span>
                    {vedette && <span className="mt-2 inline-block self-start rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">Économise {formaterFCFA(economie)}</span>}
                    <span className={`mt-3 rounded-xl px-3 py-2 text-center text-xs font-bold ${choisi ? "bg-primary text-primary-foreground" : "border border-primary/40 text-primary"}`}>{choisi ? "✓ Formule choisie" : "Choisir cette formule"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {choix && (
            <div id="paiement" className="card-soft scroll-mt-20 space-y-4">
              <p className="font-display text-base font-extrabold tracking-tight">Étape 2 · Paiement · {nomPlan(choix)} · {formaterFCFA(prix(choix))}</p>

              {/* Étape 1 */}
              <Etape n="A" titre="Envoie l'argent">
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
                <p className="text-xs leading-relaxed text-muted-foreground">Envoie le montant exact. Tu reçois ensuite un SMS de confirmation.</p>
              </Etape>

              {/* Étape 2 */}
              <Etape n="B" titre="Prouve ton paiement">
                <div className="space-y-2 rounded-2xl border border-primary/30 bg-primary/5 p-3 text-xs leading-relaxed">
                  <p className="flex items-center gap-1.5 text-sm font-bold"><HelpCircle className="h-4 w-4 text-primary" /> C'est quoi la référence ?</p>
                  <p>C'est le <b>code unique</b> de ton paiement. Tu le trouves dans le SMS de confirmation reçu après avoir payé : il est souvent écrit « Réf », « ID de transaction » ou « Transaction ID ».</p>
                  <div className="rounded-2xl rounded-bl-sm border border-border bg-card p-3 text-[13px] leading-relaxed">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Exemple de SMS</p>
                    Vous avez envoyé <b>{montantExemple}</b> au {numero || "57 47 67 24"}. Réf : <mark className="rounded bg-primary/25 px-1 font-bold text-foreground">PP240615.1432.B58210</mark>. Nouveau solde : …
                  </div>
                  <p>Ici, la référence est <b className="text-primary">PP240615.1432.B58210</b>. Ton SMS peut être un peu différent, mais le code ressemble à ça : des lettres, des chiffres et parfois des points.</p>
                  <p className="flex items-start gap-1.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>Ne donne <b>jamais</b> ton code secret (PIN) Mobile Money. On ne te le demande jamais.</span></p>
                </div>

                <label className="block text-sm font-semibold" htmlFor="ref-paiement">Référence de la transaction</label>
                <input id="ref-paiement" className="input" placeholder="Ex : PP240615.1432.B58210" value={reference} onChange={(e) => setReference(e.target.value)} autoCapitalize="characters" autoComplete="off" />

                <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" /></div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold">Envoie une capture d'écran de ton paiement</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">Tu n'arrives pas à trouver la référence ? Prends une capture d'écran du SMS ou de ton historique de paiement : l'équipe ReviseBF la lit et vérifie pour toi.</p>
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
                </div>
              </Etape>

              {tarifs.instructions && <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{tarifs.instructions}</p>}
              {err && <p className="text-sm font-medium text-destructive">{err}</p>}

              {/* Étape 3 */}
              <Etape n="C" titre="Envoie ta demande">
                <button onClick={() => void envoyer()} disabled={occupe || !numero || (!reference.trim() && !capture)} className="btn-primary w-full"><Sparkles className="h-4 w-4" /> {occupe ? "Envoi…" : "J'ai payé, envoyer ma demande"}</button>
                <p className="text-center text-[11px] leading-relaxed text-muted-foreground">Chaque paiement est vérifié par l'équipe ReviseBF avant l'activation. Une question ? <Link to="/aide" className="font-semibold text-primary underline">Aide / Contact</Link></p>
              </Etape>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Etape({ n, titre, children }: { n: string; titre: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <p className="flex items-center gap-2 font-display text-sm font-bold">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-bold text-primary-foreground" style={DEGRADE}>{n}</span> {titre}
      </p>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}
