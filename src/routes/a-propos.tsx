import { seoPage } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AUTEUR, Copyright, Page } from "@/components/AppShell";

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-3 font-display text-base font-bold text-foreground">{children}</h2>;
}

export const Route = createFileRoute("/a-propos")({
  head: () => seoPage({ path: "/a-propos", title: "À propos de RéviseBF — Révision scolaire au Burkina Faso", description: "RéviseBF aide les élèves du Burkina Faso à réviser de la 6e à la Terminale : quiz QCM et Vrai/Faux, duels, cours en ligne, sujets corrigés et IA ReviseBF. Découvre la mission et le créateur de la plateforme." }),
  component: () => (
    <Page title="À propos" footer={<Copyright className="mt-6" />}>
      <p className="text-base font-semibold text-foreground">Réviser mieux, réussir ensemble.</p>
      <p>RéviseBF est née d'une idée simple : chaque élève du Burkina Faso doit pouvoir réviser facilement, partout, avec un simple téléphone, sans que cela coûte cher en données ni en temps.</p>

      <H>Notre mission</H>
      <p>Aider les élèves de la 6e à la Terminale à mieux comprendre leurs leçons, à s'entraîner régulièrement et à aborder le BEPC et le Bac avec plus de confiance. Apprendre devient un jeu, mais le sérieux reste au rendez-vous.</p>

      <H>Ce que tu trouves dans RéviseBF</H>
      <p><b className="text-foreground">Des quiz par leçon et par classe.</b> L'application suit les programmes : Histoire-Géographie, SVT, Physique-Chimie, Mathématiques, Anglais et Philosophie selon ta classe. Chaque leçon propose des QCM et des questions Vrai ou Faux pour vérifier ce que tu as compris. Tu choisis ton nombre de questions et tu vois ton bilan à la fin.</p>
      <p><b className="text-foreground">Des duels en ligne.</b> Crée un salon, invite tes camarades avec un code et affrontez-vous sur les mêmes questions. Le classement s'affiche à la fin.</p>
      <p><b className="text-foreground">Des cours en ligne.</b> Des vidéos, des documents PDF et des cours écrits, rangés par chapitre puis par leçon, pour réviser le cours avant de t'entraîner.</p>
      <p><b className="text-foreground">Des sujets et exercices corrigés.</b> Des sujets de type BEPC et Bac avec leurs corrigés, dans l'espace Premium.</p>
      <p><b className="text-foreground">IA ReviseBF.</b> Envoie un sujet ou un exercice que tu ne comprends pas : IA ReviseBF t'explique et te guide pas à pas. Elle peut se tromper : vérifie toujours avec ton cours et ton enseignant.</p>
      <p><b className="text-foreground">Un suivi de ta progression</b>, des rappels de révision, et le mode hors ligne : les quiz solo marchent même sans connexion.</p>

      <H>Gratuit, et Premium</H>
      <p>Les quiz, les duels et les cours en ligne sont accessibles à tous. L'espace Premium (sujets corrigés et IA ReviseBF) est payant : il permet de financer l'amélioration de la plateforme. Il n'y a aucune publicité dans l'application. Tu peux découvrir les offres dans la page <Link to="/abonnement" className="font-semibold text-primary">Abonnement</Link>.</p>

      <H>Nos engagements</H>
      <p>Des questions relues et classées par leçon, une application simple et rapide sur téléphone, le respect de ta vie privée (voir la <Link to="/confidentialite" className="font-semibold text-primary">politique de confidentialité</Link>) et de nouvelles leçons ajoutées régulièrement. Les questions sont une aide à la révision : ton cours et ton enseignant restent tes meilleures références.</p>

      <H>Qui est derrière RéviseBF ?</H>
      <p>RéviseBF est imaginée, écrite et développée par <b className="text-foreground">{AUTEUR}</b>, étudiant en Assurance, Banque, Finance et développeur indépendant, avec l'équipe RéviseBF.</p>
      <p>Il construit l'application pas à pas, avec la même exigence qu'un projet professionnel : des leçons fiables, une utilisation simple sur téléphone, et aucune publicité. Chaque suggestion d'élève ou d'enseignant aide à améliorer la version suivante.</p>

      <H>Une idée, une erreur à signaler ?</H>
      <p>Une question qui te semble fausse, une leçon à ajouter, une idée pour améliorer l'application ? Écris à l'équipe RéviseBF depuis la page <Link to="/aide" className="font-semibold text-primary">Aide / Contact</Link> : nous lisons chaque message.</p>
    </Page>
  ),
});
