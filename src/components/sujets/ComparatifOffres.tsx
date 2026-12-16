import type { ReactNode } from "react";
import { Check, Crown, Minus } from "lucide-react";
import { formaterFCFA, type Tarifs } from "@/lib/abonnement";

type Ligne = { texte: string; ok: boolean; fort?: boolean };

const GRATUIT: Ligne[] = [
  { texte: "Quiz par classe, matière et leçon", ok: true },
  { texte: "Duels en ligne entre amis", ok: true },
  { texte: "Cours en ligne : vidéos, PDF, leçons", ok: true },
  { texte: "Progression et bilans à partager", ok: true },
  { texte: "Quiz sans Internet", ok: true },
  { texte: "Sujets BEPC et Bac corrigés", ok: false },
  { texte: "IA ReviseBF", ok: false },
];

/** Gratuit à gauche, Premium à droite : le choix est clair, sans pression. */
export function ComparatifOffres({ tarifs, plan = null, libre = false, ctaGratuit, ctaPremium }: {
  tarifs: Tarifs | null;
  plan?: "gratuit" | "premium" | null;   // formule actuelle de la personne (si on la connaît)
  libre?: boolean;                        // true : Premium est ouvert à tous pendant le lancement
  ctaGratuit: ReactNode;
  ctaPremium: ReactNode;
}) {
  const economie = tarifs ? tarifs.prixMensuel * 12 - tarifs.prixAnnuel : 0;
  const premium: Ligne[] = [
    { texte: "Tout ce qui est gratuit", ok: true },
    { texte: "Tous les sujets BEPC et Bac", ok: true, fort: true },
    { texte: "Exercices et corrigés détaillés", ok: true, fort: true },
    { texte: tarifs ? `IA ReviseBF : jusqu'à ${tarifs.iaLimite} questions par jour` : "IA ReviseBF : ton assistant personnel", ok: true, fort: true },
    { texte: "Activation dès que ton paiement est vérifié", ok: true },
  ];

  return (
    <div className="grid grid-cols-2 items-stretch gap-3">
      {/* ----- Gratuit ----- */}
      <div className="flex flex-col rounded-3xl border border-border bg-card p-4" style={{ boxShadow: "var(--shadow-soft)" }}>
        <p className="flex items-center gap-1.5 font-display text-sm font-bold">
          Gratuit {plan === "gratuit" && <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">Ton plan</span>}
        </p>
        <p className="prix mt-2 text-3xl font-extrabold leading-none">0 <span className="text-sm font-bold text-muted-foreground">FCFA</span></p>
        <p className="mt-1 min-h-8 text-xs leading-snug text-muted-foreground">Pour réviser et t'entraîner, sans limite de temps.</p>
        <div className="mt-3">{ctaGratuit}</div>
        <ul className="mt-4 space-y-2.5 border-t border-border pt-4">
          {GRATUIT.map((l) => <Item key={l.texte} l={l} />)}
        </ul>
      </div>

      {/* ----- Premium ----- */}
      <div className="theme-premium relative flex flex-col rounded-3xl border-2 border-primary bg-card p-4" style={{ boxShadow: "var(--shadow-soft)" }}>
        <span className="absolute -top-3 left-4 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" }}>
          <Crown className="h-3 w-3" /> Recommandé
        </span>
        <p className="flex items-center gap-1.5 font-display text-sm font-bold text-primary">
          Premium {plan === "premium" && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">Ton plan</span>}
        </p>
        {libre ? (
          <p className="prix mt-2 text-2xl font-extrabold leading-tight">Libre <span className="block text-xs font-semibold text-muted-foreground">pour le lancement</span></p>
        ) : tarifs ? (
          <p className="prix mt-2 text-3xl font-extrabold leading-none">{tarifs.prixMensuel.toLocaleString("fr-FR")} <span className="text-sm font-bold text-muted-foreground">FCFA / mois</span></p>
        ) : (
          <p className="prix mt-2 text-2xl font-extrabold leading-none">Premium</p>
        )}
        <p className="mt-1 min-h-8 text-xs leading-snug text-muted-foreground">
          {tarifs && !libre ? `ou ${formaterFCFA(tarifs.prixAnnuel)} par an${economie > 0 ? ` (${formaterFCFA(economie)} d'économie)` : ""}` : "Va plus loin dans tes révisions."}
        </p>
        <div className="mt-3">{ctaPremium}</div>
        <ul className="mt-4 space-y-2.5 border-t border-border pt-4">
          {premium.map((l) => <Item key={l.texte} l={l} />)}
        </ul>
      </div>
    </div>
  );
}

function Item({ l }: { l: Ligne }) {
  return (
    <li className={`flex items-start gap-2 text-xs leading-snug ${l.ok ? "" : "text-muted-foreground"}`}>
      {l.ok
        ? <span className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" strokeWidth={3} /></span>
        : <span className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"><Minus className="h-3 w-3" strokeWidth={3} /></span>}
      <span className={l.fort ? "font-semibold" : ""}>{l.texte}</span>
    </li>
  );
}
