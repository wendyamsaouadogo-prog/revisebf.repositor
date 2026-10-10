import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/AppShell";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({ meta: [
    { title: "Politique de confidentialité — RéviseBF" },
    { name: "description", content: "Quelles données RéviseBF utilise, pourquoi, et comment tu gardes le contrôle." },
    { property: "og:title", content: "Confidentialité — RéviseBF" },
    { property: "og:description", content: "Le minimum de données, jamais revendues." },
  ] }),
  component: () => (
    <Page title="Politique de confidentialité">
      <p>Chez RéviseBF, nous respectons ta vie privée. Nous utilisons le moins de données possible, uniquement pour faire fonctionner l'application.</p>
      <h2 className="font-display text-base font-bold text-foreground">Sans compte</h2>
      <p>Tu peux réviser librement sans t'inscrire. Tes scores, ta classe et tes réglages restent alors uniquement sur ton téléphone. Tu peux les effacer à tout moment depuis la page Progression.</p>
      <p>Pour savoir combien de téléphones utilisent l'application, un identifiant aléatoire (sans ton nom, ton numéro ni ta position) est créé sur ton téléphone et compté de façon anonyme. Il est relié à ton compte seulement si tu t'en crées un.</p>
      <h2 className="font-display text-base font-bold text-foreground">Avec un compte</h2>
      <p>Le compte sert seulement aux duels en ligne. Nous enregistrons ton nom, ton e-mail ou ton numéro de téléphone, et tes scores de duel. Ton mot de passe est chiffré : personne, pas même nous, ne peut le lire.</p>
      <h2 className="font-display text-base font-bold text-foreground">Ce que nous ne faisons jamais</h2>
      <p>Pas de publicité, pas de traceurs publicitaires, et aucune revente de tes données. Les autres joueurs d'un duel ne voient que ton nom et ton score.</p>
      <h2 className="font-display text-base font-bold text-foreground">Tes droits</h2>
      <p>Tu peux demander la suppression de ton compte et de tes données à tout moment en nous écrivant sur WhatsApp au +226 57 47 67 24.</p>
    </Page>
  ),
});
