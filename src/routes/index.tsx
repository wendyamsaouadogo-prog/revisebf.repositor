import { seoPage, SITE_NAME, SITE_URL } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Play, Swords, BookOpen, BarChart3, Settings, LifeBuoy, Sparkles, Trophy, Share2, GraduationCap, FileText, Bot } from "lucide-react";
import { AppShell, Copyright } from "@/components/AppShell";
import { Partager } from "@/components/Partager";
import { CLASSES, totalQuestions } from "@/data/curriculum";
import eleves from "@/assets/eleves.jpg";

export const Route = createFileRoute("/")({
  head: () => {
    const base = seoPage({
      path: "/",
      title: "RéviseBF — Révision et quiz du collège au lycée, Burkina Faso",
      description: "Plateforme de révision pour les élèves du Burkina Faso : quiz QCM et Vrai/Faux de la 6e à la Terminale, cours en ligne, sujets BEPC et Bac, duels entre amis.",
    });
    return {
      ...base,
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "fr", description: "Plateforme de révision scolaire pour les élèves du Burkina Faso, de la 6e à la Terminale." },
            { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/icon-512.png`, founder: { "@type": "Person", name: "SAOUADOGO W E Epiphane" } },
          ],
        }),
      }],
    };
  },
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
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">Révise tes cours de la 6e à la Terminale au Burkina Faso</h1>
          <p className="mt-2 font-display text-sm font-semibold opacity-90">« Réviser mieux, réussir ensemble. » — ENOCK et amis</p>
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

      <section className="mt-7">
        <h2 className="mb-2 font-display text-lg font-bold">Réviser par classe</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          RéviseBF aide les élèves du Burkina Faso à réviser de la 6e à la Terminale : quiz de QCM et de Vrai/Faux par matière et par leçon
          (Histoire-Géographie, SVT, Physique-Chimie, Mathématiques, Anglais et Philosophie selon les classes), cours en ligne,
          sujets type BEPC et Bac avec corrigés, et duels entre amis.
        </p>
        <div className="flex flex-wrap gap-2">
          {CLASSES.map((c) => (
            <Link key={c.id} to="/revision/$classe" params={{ classe: c.id }} className="pill">Réviser en {c.nom}</Link>
          ))}
        </div>
      </section>

      <div className="mt-7"><Partager /></div>
      <nav aria-label="Informations" className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <Link to="/a-propos" className="underline">À propos</Link>
        <Link to="/aide" className="underline">Aide et contact</Link>
        <Link to="/confidentialite" className="underline">Confidentialité</Link>
      </nav>
      <Copyright className="mt-3" />
    </AppShell>
  );
}
