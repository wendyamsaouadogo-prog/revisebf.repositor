import { Link } from "@tanstack/react-router";
import { PaiementWariguai } from "@/components/PaiementWariguai";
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

      <PaiementWariguai offre="pro" mensuel={tarifs.prixMensuel} annuel={tarifs.prixAnnuel} actif={!!actif} onPaye={etat.recharger} />
    </section>
  );
}
