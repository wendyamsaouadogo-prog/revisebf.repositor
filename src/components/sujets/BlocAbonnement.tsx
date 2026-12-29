import { Link } from "@tanstack/react-router";
import { PaiementWariguai } from "@/components/PaiementWariguai";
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
  if (etat.erreur) return <p className="card-soft text-sm text-destructive">{etat.erreur}</p>;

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

      <PaiementWariguai offre="sujets" mensuel={tarifs.prixMensuel} annuel={tarifs.prixAnnuel} actif={!!actif} onPaye={etat.recharger} />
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
