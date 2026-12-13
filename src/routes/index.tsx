import { createFileRoute, Link } from "@tanstack/react-router";
import { Play, Swords, BookOpen, BarChart3, Settings, LifeBuoy, Sparkles, Trophy, Share2, GraduationCap, FileText, Bot } from "lucide-react";
import { AppShell, Copyright } from "@/components/AppShell";
import { Partager } from "@/components/Partager";
import { CLASSES, totalQuestions } from "@/data/curriculum";
import eleves from "@/assets/eleves.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RéviseBF — Quiz de révision de la 6e à la Terminale" },
      { name: "description", content: "Révise l'Histoire-Géographie, les SVT, la Physique-Chimie et les Maths, de la 6e à la Terminale, avec des quiz adaptés aux élèves du Burkina Faso." },
      { property: "og:title", content: "RéviseBF — Quiz pour les élèves du Burkina Faso" },
      { property: "og:description", content: "QCM, Vrai/Faux, duels en ligne entre amis et suivi de progression." },
    ],
  }),
  component: Index,
});

const CARTES = [
  { to: "/classique", titre: "Mode classique", texte: "Choisis ta classe, ta matière et ton nombre de questions.", icon: Play, tone: "tone-sky" },
  { to: "/duel", titre: "Duel en ligne", texte: "Crée un code, invite tes amis, le meilleur gagne.", icon: Swords, tone: "tone-red" },
  { to: "/classes", titre: "Réviser par classe", texte: "Toutes les leçons de la 6e à la Terminale.", icon: BookOpen, tone: "tone-gold" },
  { to: "/cours", titre: "Cours en ligne", texte: "Vidéos, PDF et leçons à lire (compte et Internet requis).", icon: GraduationCap, tone: "tone-violet" },
  { to: "/sujets", titre: "Sujets et exercices", texte: "Sujets type BEPC et Bac, exercices et corrigés (abonnement).", icon: FileText, tone: "tone-gold" },
  { to: "/espace-ia", titre: "Espace IA", texte: "Envoie un sujet : l'IA t'aide à le traiter pas à pas.", icon: Bot, tone: "tone-sky" },
  { to: "/progression", titre: "Progression", texte: "Tes scores et ta réussite par matière.", icon: BarChart3, tone: "tone-violet" },
  { to: "/parametres", titre: "Paramètres", texte: "Sons, chronomètre et classe par défaut.", icon: Settings, tone: "tone-green" },
  { to: "/aide", titre: "Aide", texte: "Une question ? Écris-nous sur WhatsApp.", icon: LifeBuoy, tone: "tone-red" },
] as const;

function Index() {
  return (
    <AppShell>
      <section className="hero grid items-center gap-4 sm:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest opacity-85">Burkina Faso · 6e → Terminale</p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">« Réviser mieux, réussir ensemble. »</h1>
          <p className="mt-1 font-display text-sm font-semibold opacity-90">— ENOCK et amis</p>
          <p className="mt-2 max-w-md text-sm opacity-90">{CLASSES.length} classes, {totalQuestions().toLocaleString("fr-FR")} questions de QCM et de Vrai/Faux, classées par matière et par leçon.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/classique" className="btn-hero">Commencer</Link>
            <Link to="/duel" className="btn-hero-ghost">Lancer un duel</Link>
          </div>
        </div>
        <img src={eleves} alt="Deux élèves burkinabè qui révisent ensemble" width={1024} height={1024} className="w-full rounded-2xl border-4 border-primary-foreground/30 object-cover shadow-lg" />
      </section>

      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[[Sparkles, "Leçons officielles"], [Trophy, "Duels entre amis"], [Share2, "Bilan à partager"]].map(([I, t]) => {
          const Icon = I as typeof Sparkles;
          return <div key={t as string} className="rounded-2xl bg-card/70 p-3 text-xs font-semibold"><Icon className="mx-auto mb-1 h-5 w-5 text-primary" />{t as string}</div>;
        })}
      </div>

      <h2 className="mb-3 mt-7 font-display text-lg font-bold">Que veux-tu faire ?</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CARTES.map(({ to, titre, texte, icon: Icon, tone }) => (
          <Link key={to} to={to} data-guide={to} className="feature-card">
            <span className={`icon-badge ${tone}`}><Icon className="h-5 w-5" /></span>
            <span className="mt-3 block font-display font-semibold">{titre}</span>
            <span className="mt-1 block text-xs text-muted-foreground">{texte}</span>
          </Link>
        ))}
      </div>

      <div className="mt-7"><Partager /></div>
      <Copyright className="mt-8" />
    </AppShell>
  );
}
