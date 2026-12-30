import { seoPage } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { Page } from "@/components/AppShell";

const WA = "https://wa.me/22657476724?text=" + encodeURIComponent("Bonjour, j'ai une question sur RéviseBF.");

function Q({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-border bg-card px-4 py-3">
      <summary className="cursor-pointer list-none font-semibold text-foreground marker:content-none">{q}</summary>
      <div className="mt-2 space-y-2 text-sm">{children}</div>
    </details>
  );
}
function Titre({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-3 font-display text-base font-bold text-foreground">{children}</h2>;
}
const Lien = ({ children }: { children: React.ReactNode }) => (
  <a className="font-semibold text-primary" href={WA} target="_blank" rel="noreferrer">{children}</a>
);

export const Route = createFileRoute("/aide")({
  head: () => seoPage({ path: "/aide", title: "Aide et contact — RéviseBF", description: "Comment utiliser RéviseBF, créer ton compte, te connecter, récupérer ton mot de passe, t'abonner, et contacter l'équipe RéviseBF sur WhatsApp." }),
  component: () => (
    <Page title="Aide / Contact">
      <div className="space-y-2 rounded-2xl border border-primary/30 bg-primary/5 p-4">
        <p className="font-semibold text-foreground">Besoin d'aide ? L'équipe RéviseBF te répond.</p>
        <p className="text-sm">Écris-nous sur WhatsApp, en expliquant ton souci en une ou deux phrases. Si tu as un problème de compte, indique l'adresse e-mail avec laquelle tu t'es inscrit (jamais ton mot de passe).</p>
        <a href={WA} target="_blank" rel="noreferrer" className="btn-primary w-full"><MessageCircle className="h-4 w-4" /> Écrire à l'équipe RéviseBF · 57 47 67 24</a>
      </div>

      <Titre>Compte et connexion</Titre>
      <Q q="Comment créer mon compte ?">
        <p>Appuie sur « Se connecter » puis sur l'onglet <b>S'inscrire</b>. Entre ton nom, ton adresse e-mail et un mot de passe d'au moins 6 caractères, puis appuie sur « Créer mon compte ».</p>
        <p>Une adresse e-mail est obligatoire : tu reçois un <b>e-mail de confirmation</b>. Ouvre-le et appuie sur le lien de confirmation. Ensuite, reviens dans l'application et connecte-toi.</p>
        <p>Le compte est facultatif : tu peux réviser sans compte. Il sert aux duels en ligne, à l'abonnement Premium et à l'Espace IA.</p>
      </Q>
      <Q q="Je n'ai pas reçu l'e-mail de confirmation">
        <p>Attends quelques minutes, puis vérifie aussi le dossier <b>Courrier indésirable (spam)</b> de ta boîte mail. Vérifie que ton adresse est bien écrite, sans faute.</p>
        <p>Si rien n'arrive, écris-nous sur WhatsApp avec ton adresse e-mail : l'équipe RéviseBF vérifiera ton compte avec toi. <Lien>Écrire à l'équipe</Lien></p>
      </Q>
      <Q q="Je n'arrive pas à me connecter">
        <p>Vérifie ces points un par un :</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Tu as bien confirmé ton e-mail en appuyant sur le lien reçu par e-mail.</li>
          <li>Ton adresse e-mail est écrite exactement comme à l'inscription, sans faute.</li>
          <li>Ton mot de passe est correct : attention aux majuscules et aux espaces.</li>
          <li>Ton téléphone est connecté à Internet : la connexion à un compte en a besoin.</li>
        </ul>
        <p>Si le problème continue, utilise « Mot de passe oublié ? » ou écris-nous. <Lien>Écrire à l'équipe</Lien></p>
      </Q>
      <Q q="J'ai oublié mon mot de passe">
        <p>Sur la page de connexion, appuie sur <b>« Mot de passe oublié ? »</b>, entre ton adresse e-mail : tu reçois un lien pour choisir un nouveau mot de passe.</p>
        <p>Tu ne reçois pas le message ? Vérifie le dossier spam. Sinon, écris à l'équipe RéviseBF sur WhatsApp avec l'adresse e-mail de ton compte : nous t'aiderons. <Lien>Écrire à l'équipe</Lien></p>
      </Q>
      <Q q="Je veux supprimer mon compte">
        <p>Écris-nous sur WhatsApp avec l'adresse e-mail de ton compte. Nous supprimons ton compte et tes données. Plus de détails dans la <Link to="/confidentialite" className="font-semibold text-primary">politique de confidentialité</Link>.</p>
      </Q>

      <Titre>Réviser</Titre>
      <Q q="Comment réviser une leçon ?">
        <p>Menu ☰ → Réviser par classe → ta classe → ta matière → une leçon. Choisis ensuite combien de questions tu veux faire. À la fin, tu vois ton bilan.</p>
      </Q>
      <Q q="Quelle est la différence avec le mode classique ?">
        <p>Dans le mode classique, tu choisis ta classe et ta matière, et les questions de toutes les leçons sont mélangées.</p>
      </Q>
      <Q q="Comment marchent les duels en ligne ?">
        <p>Connecte-toi, crée un duel et envoie le code à tes amis. Quand tout le monde est dans le salon, lance le duel : vous répondez aux mêmes questions et le classement s'affiche à la fin. Les duels demandent une connexion Internet et un compte.</p>
      </Q>
      <Q q="Où sont mes cours en ligne ?">
        <p>Sur l'accueil, appuie sur la carte « Cours en ligne » : tu y trouves des vidéos, des PDF et des cours écrits, par chapitre puis par leçon. Une connexion Internet et un compte sont nécessaires. Si une vidéo ne démarre pas, vérifie ta connexion et réessaie.</p>
      </Q>
      <Q q="Comment partager mon résultat ?">
        <p>À la fin d'un quiz, appuie sur « Partager » ou « Enregistrer l'image ».</p>
      </Q>

      <Titre>Premium et IA ReviseBF</Titre>
      <Q q="Comment m'abonner à Premium ?">
        <p>Ouvre « Sujets et exercices » ou « Espace IA » : l'abonnement est présenté juste en dessous. Tu peux aussi l'ouvrir depuis le menu ☰ → Abonnement Premium.</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Choisis ta formule, coche la case d'acceptation et appuie sur « Payer ».</li>
          <li>Sur la page sécurisée de Wariguai, choisis ton moyen de paiement et suis les instructions.</li>
          <li>Si un code OTP Orange Money est demandé, compose *144*4*6*montant# avec le prix affiché à la place de « montant ».</li>
          <li>Reviens sur RéviseBF : ton abonnement s'active automatiquement.</li>
        </ol>
      </Q>
      <Q q="J'ai payé mais mon abonnement n'est pas activé">
        <p>Attends une minute, puis appuie sur « Vérifier à nouveau » sous le bouton de paiement. Si rien ne change, ne paie pas une deuxième fois : écris-nous avec ton nom de compte, la date, le montant et la référence de la transaction. <Lien>Écrire à l'équipe</Lien></p>
      </Q>
      <Q q="Comment utiliser IA ReviseBF ?">
        <p>Dans « Espace IA », envoie un texte, une photo ou un PDF d'un sujet ou d'un exercice. IA ReviseBF t'explique et te guide pas à pas. Elle peut se tromper : vérifie avec ton cours et ton enseignant. L'Espace IA fait partie de Premium.</p>
      </Q>

      <Titre>Application, son et notifications</Titre>
      <Q q="Comment installer l'application sur mon téléphone ?">
        <p>Appuie sur « Installer l'application » dans l'application, puis suis les étapes à l'écran. Sur le navigateur, tu peux aussi choisir « Ajouter à l'écran d'accueil » dans le menu.</p>
      </Q>
      <Q q="L'application marche-t-elle sans Internet ?">
        <p>Oui pour les quiz solo : un bandeau « Mode hors ligne » s'affiche. Les duels, les cours en ligne, les sujets et IA ReviseBF ont besoin d'Internet. Tes résultats hors ligne sont gardés sur ton téléphone puis envoyés quand tu retrouves la connexion.</p>
      </Q>
      <Q q="Je ne reçois pas les notifications">
        <p>Vérifie que les notifications sont activées dans les <b>Paramètres</b> de l'application et dans les réglages de ton téléphone (pour ton navigateur ou l'application installée). Si tu les avais refusées, autorise-les dans les réglages du téléphone, puis rouvre l'application.</p>
      </Q>
      <Q q="Comment couper la musique ou les sons ?">
        <p>Ouvre Paramètres et désactive « Musique de fond pendant le jeu » ou « Sons et ovations » : c'est pris en compte tout de suite. Tu peux aussi couper la musique avec le bouton en haut de l'écran.</p>
      </Q>

      <Titre>Tu as encore une question ?</Titre>
      <p>Écris à l'équipe RéviseBF sur WhatsApp au <Lien>+226 57 47 67 24</Lien> : nous te répondons dès que possible. Merci de faire confiance à RéviseBF !</p>
    </Page>
  ),
});
