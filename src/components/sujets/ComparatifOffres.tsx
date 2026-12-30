import type { ReactNode } from "react";
import { Check, Crown, Minus } from "lucide-react";
import { formaterFCFA, type Tarifs } from "@/lib/abonnement";
import { AssistantIA } from "@/components/AssistantIA";

type Ligne = { texte: string; ok: boolean; fort?: boolean };

const GRATUIT: Ligne[] = [
  { texte: "Quiz par classe, matière et leçon", ok: true },
  { texte: "Duels en ligne entre amis", ok: true },
  { texte: "Cours en ligne : vidéos, PDF, leçons", ok: true },
  { texte: "Progression et bilans à partager", ok: true },
  { texte: "Quiz sans Internet", ok: true },
  { texte: "Sujets BEPC et Bac corrigés", ok: false },
  { texte: "IA ReviseBF, ton assistant", ok: false },
  { texte: "Aide pas à pas sur tes exercices", ok: false },
];

/** Gratuit à gauche, Premium à droite : le choix est clair, sans pression. */
export function ComparatifOffres({ tarifs, plan = null, libre = false, ctaGratuit, ctaPremium }: {
  tarifs: Tarifs | null;
  plan?: "gratuit" | "premium" | null;   // formule actuelle de la personne (si on la connaît)
  libre?: boolean;                        // true : Premium est ouvert à tous pendant le lancement
  ctaGratuit: ReactNode;
  ctaPremium: ReactNode;
}) {
  const economie = tarifs && tarifs.prixAnnuel > 0 ? tarifs.prixMensuel * 12 - tarifs.prixAnnuel : 0;
  const premium: Ligne[] = [
    { texte: "Tout le gratuit, et en plus :", ok: true },
    { texte: "Tous les sujets BEPC et Bac, sans limite", ok: true, fort: true },
    { texte: "Corrigés détaillés pour comprendre tes erreurs", ok: true, fort: true },
    { texte: tarifs ? `IA ReviseBF : ton assistant personnel, jusqu'à ${tarifs.iaLimite} questions par jour` : "IA ReviseBF : ton assistant personnel", ok: true, fort: true },
    { texte: "Envoie un exercice en photo ou en PDF, reçois l'explication pas à pas", ok: true, fort: true },
    { texte: "Accès activé automatiquement après le paiement", ok: true },
  ];

  return (
    <div className="grid grid-cols-2 items-stretch gap-3">
      {/* ----- Gratuit ----- */}
      <div className="flex flex-col rounded-3xl border border-border bg-card p-4" style={{ boxShadow: "var(--shadow-soft)" }}>
        <p className="flex items-center gap-1.5 font-display text-sm font-bold">
          Gratuit {plan === "gratuit" && <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">Ton plan</span>}
        </p>
        <p className="prix mt-2 text-3xl font-extrabold leading-none">0 <span className="text-sm font-bold text-muted-foreground">FCFA</span></p>
        <p className="mt-1 min-h-8 text-xs leading-snug text-muted-foreground">Les bases pour t'entraîner.</p>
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
        ) : tarifs && tarifs.prixMensuel > 0 ? (
          <p className="prix mt-2 text-3xl font-extrabold leading-none">{tarifs.prixMensuel.toLocaleString("fr-FR")} <span className="text-sm font-bold text-muted-foreground">FCFA / mois</span></p>
        ) : (
          <p className="prix mt-2 text-2xl font-extrabold leading-none">Premium</p>
        )}
        <p className="mt-1 min-h-8 text-xs font-medium leading-snug text-foreground">
          {tarifs && tarifs.prixMensuel > 0 && !libre ? `Soit environ ${Math.round(tarifs.prixMensuel / 30)} FCFA par jour. Ou ${formaterFCFA(tarifs.prixAnnuel)} par an${economie > 0 ? ` : ${formaterFCFA(economie)} d'économie` : ""}.` : "Tout pour réussir ton BEPC et ton Bac."}
        </p>
        <div className="mt-3">{ctaPremium}</div>
        <ul className="mt-4 space-y-2.5 border-t border-border pt-4">
          {premium.map((l) => <Item key={l.texte} l={l} />)}
        </ul>
      </div>
    </div>
  );
}

function Item({ l, grand = false }: { l: Ligne; grand?: boolean }) {
  return (
    <li className={`flex items-start gap-2 leading-snug ${grand ? "text-sm" : "text-xs"} ${l.ok ? "" : "text-muted-foreground"}`}>
      {l.ok
        ? <span className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" strokeWidth={3} /></span>
        : <span className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"><Minus className="h-3 w-3" strokeWidth={3} /></span>}
      <span className={l.fort ? "font-semibold" : ""}>{l.texte}</span>
    </li>
  );
}

/** Présentation Premium seule (sans comparaison) : affichée quand la personne a déjà choisi d'aller vers Premium. */
export function CartePremium({ tarifs, libre = false, plan = null, cta }: { tarifs: Tarifs | null; libre?: boolean; plan?: "gratuit" | "premium" | null; cta: ReactNode }) {
  const economie = tarifs && tarifs.prixAnnuel > 0 ? tarifs.prixMensuel * 12 - tarifs.prixAnnuel : 0;
  const lignes: Ligne[] = [
    { texte: "Tous les sujets BEPC et Bac, sans limite", ok: true, fort: true },
    { texte: "Exercices et corrigés détaillés pour comprendre tes erreurs", ok: true, fort: true },
    { texte: tarifs ? `IA ReviseBF, ton assistant personnel : jusqu'à ${tarifs.iaLimite} questions par jour` : "IA ReviseBF, ton assistant personnel", ok: true, fort: true },
    { texte: "Envoie un exercice en photo ou en PDF et reçois l'explication pas à pas", ok: true, fort: true },
    { texte: "Tout le gratuit reste inclus : quiz, duels et cours en ligne", ok: true },
    { texte: "Accès activé automatiquement après le paiement", ok: true },
  ];
  return (
    <div className="theme-premium relative overflow-hidden rounded-3xl border-2 border-primary bg-card p-5" style={{ boxShadow: "var(--shadow-soft)" }}>
      <AssistantIA className="pointer-events-none absolute -right-1 top-1 h-24 w-24" />
      <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" }}>
        <Crown className="h-3 w-3" /> RéviseBF Premium {plan === "premium" && "· Ton plan"}
      </span>
      <p className="mt-3 max-w-[62%] font-display text-lg font-extrabold leading-tight tracking-tight">Tout ce qu'il te faut pour réussir</p>
      {libre ? (
        <p className="prix mt-3 text-2xl font-extrabold">Libre <span className="text-sm font-semibold text-muted-foreground">pour le lancement</span></p>
      ) : tarifs && tarifs.prixMensuel > 0 ? (
        <div className="mt-3">
          <p className="prix text-4xl font-extrabold leading-none text-primary">{tarifs.prixMensuel.toLocaleString("fr-FR")} <span className="text-base font-bold text-muted-foreground">FCFA / mois</span></p>
          <p className="mt-1.5 text-xs font-medium leading-snug">Soit environ {Math.round(tarifs.prixMensuel / 30)} FCFA par jour{economie > 0 ? ` · ou ${formaterFCFA(tarifs.prixAnnuel)} par an (${formaterFCFA(economie)} d'économie)` : ""}.</p>
        </div>
      ) : null}
      <ul className="mt-4 space-y-3 border-t border-border pt-4">
        {lignes.map((l) => <Item key={l.texte} l={l} grand />)}
      </ul>
      <div className="mt-5">{cta}</div>
    </div>
  );
}
