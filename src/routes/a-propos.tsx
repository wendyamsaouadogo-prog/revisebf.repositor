import { createFileRoute } from "@tanstack/react-router";
import { AUTEUR, Copyright, Page } from "@/components/AppShell";

export const Route = createFileRoute("/a-propos")({
  head: () => ({ meta: [
    { title: "À propos — RéviseBF" },
    { name: "description", content: "RéviseBF, l'application de révision pensée pour les élèves du Burkina Faso, créée et développée par SAOUADOGO W E Epiphane." },
    { property: "og:title", content: "À propos — RéviseBF" },
    { property: "og:description", content: "Notre mission : aider chaque élève burkinabè à réussir." },
  ] }),
  component: () => (
    <Page title="À propos" footer={<Copyright className="mt-6" />}>
      <p className="text-base font-semibold text-foreground">Réviser mieux, réussir ensemble.</p>
      <p>RéviseBF est née d'une idée simple : chaque élève du Burkina Faso doit pouvoir réviser facilement, partout, avec un simple téléphone.</p>
      <p>De la 6e à la Terminale, l'application suit les programmes : Histoire-Géographie, SVT, Physique-Chimie et Mathématiques. Chaque leçon propose des QCM et des questions Vrai ou Faux pour vérifier ce que tu as compris.</p>
      <p>Tu choisis ton nombre de questions, tu vois ton bilan par leçon, et tu peux défier tes camarades en duel en ligne. Apprendre devient un jeu.</p>
      <p>Les questions sont une aide à la révision : ton cours et ton enseignant restent tes meilleures références. De nouvelles leçons arrivent régulièrement.</p>
      <h2 className="pt-3 font-display text-base font-bold text-foreground">Qui est derrière RéviseBF ?</h2>
      <p>RéviseBF est imaginée, écrite et développée par <b className="text-foreground">{AUTEUR}</b>, étudiant en Assurance, Banque, Finance et développeur indépendant.</p>
      <p>Il construit l'application pas à pas, avec la même exigence qu'un projet professionnel : des leçons fiables, une utilisation simple sur téléphone, et aucune publicité. Chaque suggestion d'élève ou d'enseignant l'aide à améliorer la version suivante.</p>
    </Page>
  ),
});
