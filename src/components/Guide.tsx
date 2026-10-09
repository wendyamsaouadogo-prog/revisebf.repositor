import { useEffect, useLayoutEffect, useState } from "react";

const KEY = "revisebf-guide-vu";

type Etape = { cible?: string; titre: string; texte: string };
const ETAPES: Etape[] = [
  { titre: "Bienvenue sur RéviseBF 👋", texte: "Ce petit guide va te montrer toutes les fonctionnalités de l'application. Lis chaque explication puis appuie sur « Suivant »." },
  { cible: "menu", titre: "Le menu", texte: "Ce bouton ouvre le menu : tu y retrouves toutes les pages (révision, duel, progression, paramètres, aide…)." },
  { cible: "connexion", titre: "Ton compte", texte: "Connecte-toi ou crée un compte gratuit avec ton e-mail ou ton numéro. Il est nécessaire pour jouer en duel." },
  { cible: "musique", titre: "La musique", texte: "Active ou coupe la musique de fond qui joue pendant les quiz, quand tu veux." },
  { cible: "/classique", titre: "Mode classique", texte: "Choisis ta classe, ta matière et le nombre de questions, puis réponds aux QCM et aux Vrai/Faux." },
  { cible: "/duel", titre: "Duel en ligne", texte: "« Lancer un duel » te donne un code à envoyer à tes amis. Eux le saisissent dans « Rejoindre un duel ». Vous répondez en direct aux mêmes questions, chronomètre en marche." },
  { cible: "/classes", titre: "Réviser par classe", texte: "Parcours toutes les leçons de la 6e à la Terminale (dont la Philosophie au lycée) et lance un quiz sur une leçon précise." },
  { cible: "/progression", titre: "Progression", texte: "Retrouve tes scores passés et ton taux de réussite par matière." },
  { cible: "/parametres", titre: "Paramètres", texte: "Règle les sons, la musique, le compte à rebours et ta classe par défaut." },
  { cible: "/aide", titre: "Aide", texte: "Une question ? Contacte-nous directement sur WhatsApp." },
  { titre: "Pendant le jeu ⏱", texte: "Un chronomètre affiche le temps que tu mets. Bonne réponse : le public t'ovationne 👏. Mauvaise réponse : il te hue 😅. À la fin, tu vois ton score, ton temps total et tu peux partager ton bilan." },
  { titre: "C'est parti ! 🚀", texte: "Tu connais maintenant toute l'application. Bonne révision !" },
];

type Box = { top: number; left: number; width: number; height: number } | null;

export function Guide() {
  const [i, setI] = useState<number | null>(null);
  const [box, setBox] = useState<Box>(null);

  useEffect(() => { if (!localStorage.getItem(KEY)) setI(0); }, []);

  const etape = i !== null ? ETAPES[i] : undefined;
  useLayoutEffect(() => {
    if (!etape) return;
    const mesurer = () => {
      const el = etape.cible ? document.querySelector<HTMLElement>(`[data-guide="${etape.cible}"]`) : null;
      if (!el) return setBox(null);
      const r = el.getBoundingClientRect();
      setBox({ top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 });
    };
    const el = etape.cible ? document.querySelector<HTMLElement>(`[data-guide="${etape.cible}"]`) : null;
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    const t = setTimeout(mesurer, 350); mesurer();
    window.addEventListener("resize", mesurer); window.addEventListener("scroll", mesurer, true);
    return () => { clearTimeout(t); window.removeEventListener("resize", mesurer); window.removeEventListener("scroll", mesurer, true); };
  }, [etape]);

  if (i === null || !etape) return null;
  const dernier = i === ETAPES.length - 1;
  const suivant = () => { if (dernier) { localStorage.setItem(KEY, "1"); setI(null); } else setI(i + 1); };
  const passer = () => { localStorage.setItem(KEY, "1"); setI(null); };

  const bulleBas = box && box.top + box.height + 220 < window.innerHeight;
  const bulleStyle = box
    ? { top: bulleBas ? box.top + box.height + 12 : Math.max(12, box.top - 12), transform: bulleBas ? undefined : "translateY(-100%)" }
    : { top: "50%", transform: "translateY(-50%)" };

  return (
    <div className="guide-root" role="dialog" aria-modal="true" aria-label="Guide de l'application">
      {box ? <div className="guide-spot" style={box} /> : <div className="guide-voile" />}
      <div className="guide-bulle" style={bulleStyle}>
        <p className="text-xs font-semibold text-muted-foreground">Étape {i + 1} / {ETAPES.length}</p>
        <h3 className="mt-1 font-display text-lg font-bold">{etape.titre}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{etape.texte}</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${((i + 1) / ETAPES.length) * 100}%` }} /></div>
        <div className="mt-4 flex justify-between gap-2">
          <button onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} className="btn-ghost !py-2">Précédent</button>
          <button onClick={suivant} className="btn-primary !py-2">{dernier ? "OK, commencer" : "Suivant"}</button>
        </div>
        <button onClick={passer} className="mt-2 w-full rounded-xl py-2 text-xs font-semibold text-muted-foreground underline-offset-4 hover:bg-muted hover:underline">
          Passer le guide
        </button>
      </div>
    </div>
  );
}

export function revoirGuide() { localStorage.removeItem(KEY); window.location.assign("/"); }
