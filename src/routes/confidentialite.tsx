import { seoPage } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { choisir } from "@/lib/consentement";
import { Page } from "@/components/AppShell";

const WA = "https://wa.me/22657476724?text=" + encodeURIComponent("Bonjour, j'ai une question sur mes données sur RéviseBF.");

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-3 font-display text-base font-bold text-foreground">{children}</h2>;
}
function Liste({ items }: { items: React.ReactNode[] }) {
  return <ul className="list-disc space-y-1 pl-5">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>;
}

export const Route = createFileRoute("/confidentialite")({
  head: () => seoPage({ path: "/confidentialite", title: "Politique de confidentialité — RéviseBF", description: "Quelles données RéviseBF utilise, pourquoi, comment elles sont protégées, et comment tu gardes le contrôle de tes informations personnelles." }),
  component: () => (
    <Page title="Politique de confidentialité">
      <p className="text-xs">Dernière mise à jour : 30 décembre 2026</p>
      <p>Chez RéviseBF, nous respectons ta vie privée. Nous utilisons le moins de données possible, uniquement pour faire fonctionner l'application et t'aider à réviser. Cette page t'explique, simplement, ce qui est enregistré, pourquoi, et ce que tu peux faire.</p>

      <H>Qui est responsable de tes données ?</H>
      <p>L'équipe RéviseBF. Pour toute question sur tes données, écris-nous sur WhatsApp au <a className="font-semibold text-primary" href={WA} target="_blank" rel="noreferrer">+226 57 47 67 24</a>.</p>

      <H>1. Sans compte</H>
      <p>Tu peux réviser librement sans t'inscrire. Tes scores, ta classe, tes réglages et ta progression restent alors uniquement sur ton téléphone. Tu peux les effacer à tout moment depuis la page Progression, ou en supprimant les données du site dans ton navigateur.</p>
      <p>Pour savoir combien de téléphones utilisent l'application, un identifiant aléatoire (sans ton nom, ton numéro ni ta position) est créé sur ton téléphone et compté de façon anonyme. Il est relié à ton compte seulement si tu t'en crées un.</p>

      <H>2. Avec un compte</H>
      <p>Le compte te permet de jouer en duel, de suivre ton abonnement Premium et d'utiliser les espaces qui demandent une connexion. Nous enregistrons :</p>
      <Liste items={[
        "ton nom (celui que tu choisis, il peut être un prénom ou un pseudo) ;",
        "ton adresse e-mail, qui sert d'identifiant de connexion et à t'envoyer le message de confirmation ;",
        "ton mot de passe, protégé : personne, pas même l'équipe RéviseBF, ne peut le lire ;",
        "tes scores et résultats de duel.",
      ]} />
      <p>Les autres joueurs d'un duel voient uniquement ton nom et ton score.</p>

      <H>3. Abonnement Premium et paiement</H>
      <p>Le paiement se fait en ligne avec Wariguai. RéviseBF lui transmet le montant et une référence de paiement. Les informations que tu saisis sur la page de Wariguai (comme ton numéro Mobile Money) sont traitées par Wariguai pour réaliser le paiement, selon ses propres règles.</p>
      <p>Nous enregistrons la formule choisie, le montant, la date, l'identifiant de la transaction et son état (en attente, payé ou échoué), ainsi que les dates de ton abonnement. Nous ne recevons jamais ton code secret Mobile Money ni ton code PIN.</p>
      <p>Si tu es un professionnel, nous enregistrons aussi les informations de ta fiche (nom, description, quartier, ville, tarifs, image) et ton numéro de téléphone. Si un élève demande un service, son nom, son numéro, sa classe et son message sont enregistrés pour que l'équipe traite la demande.</p>

      <H>4. IA ReviseBF</H>
      <p>Quand tu utilises l'Espace IA, le texte, les photos ou les PDF que tu envoies sont transmis de façon sécurisée à un prestataire d'intelligence artificielle, uniquement pour préparer la réponse. Ils ne sont pas enregistrés dans ton compte : seul le nombre de questions posées chaque jour est compté pour appliquer la limite d'utilisation.</p>
      <p>N'envoie pas d'informations personnelles (numéro de téléphone, adresse, photo de toi ou d'une autre personne). IA ReviseBF peut se tromper : vérifie toujours avec ton cours et ton enseignant.</p>

      <H>5. Notifications</H>
      <p>Si tu acceptes les notifications, un identifiant technique de ton téléphone est enregistré pour pouvoir t'envoyer des rappels de révision et des annonces de l'équipe RéviseBF. Tu peux les désactiver à tout moment dans les Paramètres de l'application ou dans les réglages de ton téléphone.</p>

      <H>6. Cours en ligne et vidéos</H>
      <p>Certaines vidéos des cours en ligne sont lues depuis un service de vidéo externe. Comme sur n'importe quel site, ce service peut alors recevoir des informations techniques de ton appareil (comme ton adresse IP) pour diffuser la vidéo. RéviseBF ne lui transmet ni ton nom ni ton compte.</p>

      <H>7. Où sont gardées tes données, et comment elles sont protégées</H>
      <p>Les données de compte sont stockées sur une base de données sécurisée, avec des règles d'accès : chaque élève ne peut consulter que ses propres informations, et seule l'équipe RéviseBF autorisée peut accéder à l'espace de gestion. Les échanges entre ton téléphone et l'application sont chiffrés (HTTPS). Nous faisons appel à des prestataires techniques (conservation des données, paiement, intelligence artificielle, notifications, vidéos) dont certains sont situés hors du Burkina Faso : ils reçoivent seulement ce qui est nécessaire à leur mission. Aucune protection n'est parfaite : choisis un mot de passe que personne ne devine et ne le partage pas.</p>

      <H>8. Combien de temps nous les gardons</H>
      <p>Les données de ton compte sont conservées tant que ton compte existe. Si tu demandes la suppression de ton compte, tes informations sont effacées. Les données gardées uniquement sur ton téléphone restent sous ton contrôle.</p>

      <H>9. Les élèves mineurs</H>
      <p>RéviseBF est faite pour des élèves, souvent mineurs. Nous ne demandons que le strict nécessaire. Nous conseillons aux plus jeunes de créer leur compte avec l'accord d'un parent ou d'un tuteur, et de ne jamais partager leur mot de passe.</p>

      <H>10. Ce que nous ne faisons jamais</H>
      <Liste items={[
        "Pas de publicité et pas de traceurs publicitaires.",
        "Aucune revente de tes données.",
        "Aucune demande de ton code secret Mobile Money.",
      ]} />

      <H>11. Tes droits</H>
      <p>Tu peux à tout moment nous demander de te dire quelles données nous avons sur toi, de corriger une information, ou de supprimer ton compte et tes données. Écris-nous sur WhatsApp au <a className="font-semibold text-primary" href={WA} target="_blank" rel="noreferrer">+226 57 47 67 24</a> en indiquant l'adresse e-mail de ton compte : l'équipe RéviseBF te répond rapidement.</p>

      <H>12. Mesure d'audience et mémoire du téléphone</H>
      <p>Pour s'afficher vite et marcher hors ligne, RéviseBF garde sur ton téléphone des informations nécessaires (connexion, progression, réglages, contenus déjà vus). Si tu l'acceptes, nous utilisons aussi un outil de mesure d'audience pour compter les visites et les pages vues, sans cookie publicitaire et sans ton nom.</p>
      <button type="button" onClick={() => choisir("")} className="btn-ghost w-full">Modifier mon choix</button>

      <H>13. Changements de cette politique</H>
      <p>Si nous changeons la façon dont nous utilisons tes données, nous mettrons cette page à jour et la date ci-dessus changera.</p>
    </Page>
  ),
});
