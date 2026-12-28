import { seoPage, SITE_NAME, SITE_URL } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Play, Swords, BookOpen, Sparkles, Trophy, Share2, GraduationCap, FileText, Crown, Briefcase, Search, Store, ArrowRight } from "lucide-react";
import { ComparatifOffres } from "@/components/sujets/ComparatifOffres";
import { AssistantIA } from "@/components/AssistantIA";
import { useTarifs } from "@/lib/abonnement";
import { AppShell, Copyright } from "@/components/AppShell";
import { Partager } from "@/components/Partager";
import { CLASSES, totalQuestions } from "@/data/curriculum";
import eleves from "@/assets/eleves.webp";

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
            { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/logo-v2-512.png`, founder: { "@type": "Person", name: "SAOUADOGO W E Epiphane" } },
          ],
        }),
      }],
    };
  },
  component: Index,
});

/** Le petit robot casqué sert d'icône à la carte « Espace IA ». */
function IconeAssistant({ className }: { className?: string }) { return <AssistantIA anime={false} className={`${className ?? ""} !h-8 !w-8`} />; }

const CARTES = [
  { to: "/classique", titre: "Mode classique", texte: "Choisis ta classe, ta matière et ton nombre de questions.", icon: Play, anim: "ico-play", tone: "tone-sky" },
  { to: "/duel", titre: "Duel en ligne", texte: "Crée un code, invite tes amis, le meilleur gagne.", icon: Swords, anim: "ico-duel", tone: "tone-red" },
  { to: "/classes", titre: "Réviser par classe", texte: "Toutes les leçons de la 6e à la Terminale.", icon: BookOpen, anim: "ico-livre", tone: "tone-gold" },
  { to: "/cours", titre: "Cours en ligne", texte: "Vidéos, PDF et leçons à lire (compte et Internet requis).", icon: GraduationCap, anim: "ico-diplome", tone: "tone-green" },
  { to: "/sujets", titre: "Sujets et exercices", texte: "Sujets type BEPC et Bac, exercices et corrigés (abonnement).", icon: FileText, anim: "ico-sujet", tone: "tone-sky" },
  { to: "/espace-ia", titre: "Espace IA", texte: "Envoie un sujet : IA ReviseBF t'aide à le traiter pas à pas.", icon: IconeAssistant, anim: "", tone: "tone-teal" },
] as const;

// Progression, Paramètres et Aide sont dans le menu (bouton ☰), plus sur l'accueil.


function Index() {
  const tarifs = useTarifs();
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
        <img src={eleves} alt="Deux élèves burkinabè qui révisent ensemble" width={800} height={800} fetchPriority="high" decoding="async" className="w-full rounded-2xl border-4 border-primary-foreground/30 object-cover shadow-lg" />
      </section>

      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[[Sparkles, "Leçons officielles"], [Trophy, "Duels entre amis"], [Share2, "Bilan à partager"]].map(([I, t]) => {
          const Icon = I as typeof Sparkles;
          return <div key={t as string} className="rounded-2xl bg-card/70 p-3 text-xs font-semibold"><Icon className="mx-auto mb-1 h-5 w-5 text-primary" />{t as string}</div>;
        })}
      </div>

      <h2 className="mb-3 mt-7 font-display text-lg font-bold">Que veux-tu faire ?</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CARTES.map(({ to, titre, texte, icon: Icon, anim, tone }) => (
          <Link key={to} to={to} data-guide={to} className="feature-card">
            <span className={`icon-badge ${tone}`}><Icon className={`h-5 w-5 ${anim}`} /></span>
            <span className="mt-3 block font-display font-semibold">{titre}</span>
            <span className="mt-1 block text-xs text-muted-foreground">{texte}</span>
            <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary">Ouvrir <ArrowRight className="ico-fleche h-3.5 w-3.5" /></span>
          </Link>
        ))}
      </div>

      {/* IA ReviseBF : l'assistant mis en avant */}
      <section className="relative mt-8 overflow-hidden rounded-3xl p-5 text-white" style={{ background: "linear-gradient(135deg, oklch(0.4 0.09 215), oklch(0.49 0.09 200) 60%, oklch(0.54 0.095 185))", boxShadow: "0 14px 34px -14px oklch(0.4 0.1 205 / 0.55)" }}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <AssistantIA className="pointer-events-none absolute -bottom-3 -right-1 h-40 w-40" />
        <p className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider"><Sparkles className="h-3.5 w-3.5" /> Nouveau · Premium</p>
        <h2 className="relative mt-3 max-w-[62%] font-display text-xl font-extrabold leading-tight tracking-tight">IA ReviseBF, ton assistant d'étude</h2>
        <p className="relative mt-2 max-w-[62%] text-sm leading-relaxed opacity-95">Bloqué sur un exercice ? Envoie-le en photo : IA ReviseBF t'explique, te guide et corrige pas à pas, à toute heure.</p>
        <Link to="/espace-ia" className="relative mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-teal shadow-md">Découvrir IA ReviseBF</Link>
      </section>

      {/* Services éducatifs : deux entrées distinctes, élèves / professionnels */}
      <section className="palette-services mt-8 space-y-4" aria-labelledby="services">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary"><Briefcase className="h-3.5 w-3.5" /> Services éducatifs</p>
          <h2 id="services" className="mt-2 font-display text-xl font-extrabold leading-tight tracking-tight">Tout ce qui t'aide à étudier, près de chez toi</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Professeurs à domicile, librairies, lieux de cours d'appui.</p>
        </div>

        <Link to="/services" className="card-soft group flex items-center gap-4 !p-4 transition hover:-translate-y-0.5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-primary-foreground" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" }}><Search className="h-6 w-6" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-primary">Élèves</span>
            <span className="block font-display text-base font-extrabold leading-tight tracking-tight">Trouver un tuteur, une librairie</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">Cherche par ville ou quartier et fais ta demande.</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5" />
        </Link>

        <Link to="/services-pro" className="card-soft group flex items-center gap-4 !p-4 transition hover:-translate-y-0.5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-muted text-foreground"><Store className="h-6 w-6" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Professionnels</span>
            <span className="block font-display text-base font-extrabold leading-tight tracking-tight">Présenter mon service aux élèves</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">Professeur, libraire, lieu de cours d'appui : accède à ton espace.</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5" />
        </Link>
      </section>

      {/* Gratuit / Premium */}
      <section className="mt-8" aria-labelledby="offres">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary"><Crown className="h-3.5 w-3.5" /> RéviseBF Premium</p>
        <h2 id="offres" className="mt-2 font-display text-xl font-extrabold leading-tight tracking-tight">Donne-toi toutes les chances de réussir</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Avec Premium, tu t'entraînes sur de vrais sujets de type BEPC et Bac, tu comprends tes erreurs grâce aux corrigés détaillés, et IA ReviseBF t'accompagne pas à pas.</p>
        <div className="mt-5">
          <ComparatifOffres
            tarifs={tarifs}
            libre={tarifs ? !tarifs.obligatoire : false}
            ctaGratuit={<Link to="/classique" className="block w-full py-2.5 text-center text-xs font-semibold text-muted-foreground underline">Continuer en gratuit</Link>}
            ctaPremium={<Link to="/abonnement" className="btn-primary w-full !px-3 !py-2.5 text-xs"><Crown className="h-4 w-4" /> Passer à Premium</Link>}
          />
        </div>
        <Link to="/abonnement" className="btn-primary mt-4 w-full"><Crown className="h-4 w-4" /> Je passe à Premium</Link>
        <p className="mt-2 text-center text-xs text-muted-foreground">Activation rapide après vérification de ton paiement par l'équipe ReviseBF.</p>
      </section>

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
        <Link to="/conditions" className="underline">Conditions d'utilisation</Link>
        <Link to="/mentions-legales" className="underline">Mentions légales</Link>
      </nav>
      <Copyright className="mt-3" />
    </AppShell>
  );
}
