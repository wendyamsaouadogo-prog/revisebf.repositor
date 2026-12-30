import { seoPage } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AUTEUR, Copyright, Page } from "@/components/AppShell";
import { LEGAL, MAJ_LEGALE } from "@/lib/legal";

const L = "font-semibold text-primary";
function H({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-3 font-display text-base font-bold text-foreground">{children}</h2>;
}
const Contact = () => <a className={L} href={LEGAL.whatsapp} target="_blank" rel="noreferrer">{LEGAL.telephone}</a>;

export const Route = createFileRoute("/mentions-legales")({
  head: () => seoPage({ path: "/mentions-legales", title: "Mentions légales — RéviseBF", description: "Éditeur, contact, activité, propriété intellectuelle et informations légales de la plateforme RéviseBF au Burkina Faso." }),
  component: () => (
    <Page title="Mentions légales" footer={<Copyright className="mt-6" />}>
      <p className="text-xs">Dernière mise à jour : {MAJ_LEGALE}</p>
      <p>Ces informations sont publiées conformément à la loi n° 045-2009/AN du 10 novembre 2009 portant réglementation des services et des transactions électroniques au Burkina Faso.</p>

      <H>1. Éditeur de la plateforme</H>
      <p>La plateforme RéviseBF (https://revisebf.me) est éditée par <b>{AUTEUR}</b>, établi au Burkina Faso, qui en est aussi le directeur de la publication.</p>
      {LEGAL.adresse && <p>Adresse : {LEGAL.adresse}.</p>}
      {LEGAL.rccm && <p>Registre du commerce (RCCM) : {LEGAL.rccm}.</p>}
      {LEGAL.ifu && <p>Identifiant financier unique (IFU) : {LEGAL.ifu}.</p>}

      <H>2. Nous contacter</H>
      <p>Téléphone et WhatsApp : <Contact />.</p>
      {LEGAL.email && <p>E-mail : <a className={L} href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.</p>}

      <H>3. Activité</H>
      <p>RéviseBF est une plateforme d'aide à la révision destinée aux élèves de la 6e à la Terminale. Elle propose des quiz, des cours en ligne, des duels, des sujets et exercices corrigés, une assistance par intelligence artificielle et un annuaire de services éducatifs.</p>
      <p>RéviseBF est une initiative indépendante. Elle ne remplace ni l'école ni l'enseignant et ne représente pas les autorités chargées des examens.</p>

      <H>4. Offres payantes</H>
      <p>L'accès Premium (élèves) et le Premium professionnel sont payants. Les prix sont indiqués en francs CFA sur la page <Link to="/abonnement" className={L}>Premium</Link> avant tout paiement. Le paiement se fait en ligne avec Wariguai. Les règles complètes figurent dans les <Link to="/conditions" className={L}>conditions d'utilisation</Link>.</p>

      <H>5. Propriété intellectuelle</H>
      <p>Le nom RéviseBF, le logo, la présentation de la plateforme, les textes, les questions, les corrigés et les documents produits par RéviseBF sont protégés. Tu peux les utiliser pour tes révisions personnelles. Toute copie, diffusion, modification ou revente sans autorisation écrite de l'éditeur est interdite.</p>
      <p>Les sujets d'examens officiels restent la propriété de leurs auteurs et des organismes qui les ont établis.</p>

      <H>6. Contenus publiés par des tiers</H>
      <p>Les annonces des professionnels (professeurs à domicile, librairies, lieux de cours d'appui) sont rédigées sous leur responsabilité. RéviseBF les relit avant publication.</p>

      <H>7. Signaler un contenu ou une erreur</H>
      <p>Si un contenu te semble illégal, offensant, faux ou contraire à tes droits, écris-nous au <Contact /> en précisant la page concernée, le problème et ton identité. Nous examinons la demande et retirons ce qui doit l'être.</p>

      <H>8. Responsabilité</H>
      <p>L'éditeur met tout en œuvre pour proposer des contenus exacts et un service disponible, sans pouvoir exclure toute erreur ou interruption. Aucun résultat aux examens n'est garanti.</p>

      <H>9. Données personnelles</H>
      <p>L'utilisation de tes données est expliquée dans la <Link to="/confidentialite" className={L}>politique de confidentialité</Link>. Au Burkina Faso, l'autorité de protection des données est la Commission de l'Informatique et des Libertés (CIL).</p>

      <H>10. Droit applicable</H>
      <p>La plateforme et les présentes mentions sont soumises au droit du Burkina Faso.</p>

      <H>11. Hébergement (information légale obligatoire)</H>
      <p className="text-xs">Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis, +1 559 288 7060.<br />Supabase Pte. Ltd., 65 Chulia Street #38-02/03, OCBC Centre, Singapour 049513, supabase.com.</p>
    </Page>
  ),
});
