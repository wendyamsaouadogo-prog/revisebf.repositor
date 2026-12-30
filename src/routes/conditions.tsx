import { seoPage } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AUTEUR, Copyright, Page } from "@/components/AppShell";
import { LEGAL, MAJ_LEGALE } from "@/lib/legal";

const L = "font-semibold text-primary";
function H({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-3 font-display text-base font-bold text-foreground">{children}</h2>;
}
const Contact = () => <a className={L} href={LEGAL.whatsapp} target="_blank" rel="noreferrer">{LEGAL.telephone}</a>;
function Liste({ items }: { items: React.ReactNode[] }) {
  return <ul className="list-disc space-y-1 pl-5">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>;
}

export const Route = createFileRoute("/conditions")({
  head: () => seoPage({ path: "/conditions", title: "Conditions générales d'utilisation — RéviseBF", description: "Les règles d'utilisation de RéviseBF : compte, contenus, abonnement Premium, paiement avec Wariguai, rétractation, IA et services éducatifs." }),
  component: () => (
    <Page title="Conditions générales d'utilisation" footer={<Copyright className="mt-6" />}>
      <p className="text-xs">Dernière mise à jour : {MAJ_LEGALE}</p>
      <p>Ces conditions fixent les règles entre toi et {AUTEUR}, éditeur de RéviseBF. En utilisant la plateforme ou en payant un abonnement, tu les acceptes. Si tu es mineur, lis-les avec un parent ou un tuteur.</p>

      <H>1. Le service</H>
      <p>RéviseBF est une aide à la révision. Elle propose des quiz, des duels, des cours en ligne, des sujets et exercices corrigés, une assistance par IA et un annuaire de services éducatifs. Elle ne remplace pas les cours ni l'enseignant et ne garantit aucun résultat aux examens.</p>

      <H>2. Accès gratuit et accès Premium</H>
      <Liste items={[
        "Une partie de la plateforme est gratuite, dont les quiz et les sujets signalés comme gratuits. Certaines fonctions demandent un compte.",
        "L'accès Premium ouvre les sujets payants, leurs corrigés et IA ReviseBF, avec une limite de questions par jour.",
        "Le Premium professionnel permet aux professeurs, librairies et lieux de cours d'appui de présenter leur activité.",
      ]} />
      <p>L'équipe peut ouvrir gratuitement certaines fonctions à tous pendant une période, par exemple lors d'un lancement.</p>

      <H>3. Ton compte</H>
      <Liste items={[
        "Donne une adresse e-mail valide et des informations exactes.",
        "Garde ton mot de passe secret : tu es responsable de ce qui est fait avec ton compte.",
        "Un compte est personnel : ne le prête pas et ne le vends pas.",
        "Préviens-nous si tu penses que quelqu'un utilise ton compte.",
      ]} />

      <H>4. Élèves mineurs</H>
      <p>Un père, une mère ou un tuteur doit donner son accord avant tout paiement fait par ou pour un mineur. Un élève mineur ne doit jamais rencontrer un prestataire sans l'accord et le suivi d'un parent.</p>

      <H>5. Prix et durée</H>
      <Liste items={[
        "Les prix sont fixés par l'équipe RéviseBF, en francs CFA. Ceux des élèves et ceux des professionnels sont différents.",
        "Le prix en vigueur est affiché avant le paiement. Un changement de prix ne modifie pas une période déjà payée.",
        "La formule mensuelle dure 30 jours et la formule annuelle 365 jours.",
        "Il n'y a pas de prélèvement automatique : tu renouvelles seulement si tu le souhaites. Un renouvellement avant la fin s'ajoute à la période en cours.",
        "Les éventuels frais de connexion Internet ou d'opérateur restent à ta charge.",
      ]} />

      <H>6. Comment souscrire</H>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Connecte-toi et ouvre la page <Link to="/abonnement" className={L}>Premium</Link>.</li>
        <li>Choisis la formule et vérifie le montant. Tu peux changer de formule avant de payer.</li>
        <li>Coche la case d'acceptation puis appuie sur « Payer ».</li>
        <li>Termine le paiement sur la page de Wariguai, où tu peux vérifier et corriger tes informations avant de valider.</li>
        <li>Au retour sur RéviseBF, le paiement est vérifié et l'accès est activé automatiquement.</li>
      </ol>

      <H>7. Paiement</H>
      <p>Le paiement se fait uniquement en ligne avec Wariguai. RéviseBF ne demande jamais ton code PIN. L'accès n'est ouvert qu'après confirmation du paiement par Wariguai. Si le paiement échoue, aucun accès n'est activé.</p>
      <p>Si tu as été débité sans activation, utilise « Vérifier à nouveau » ou contacte-nous avec la date, le montant et la référence de la transaction.</p>

      <H>8. Rétractation et remboursement</H>
      <p>La loi n° 045-2009/AN prévoit un délai de sept jours ouvrables pour renoncer à un contrat conclu en ligne. Ce droit ne s'applique plus à un service dont l'exécution a commencé avec ton accord avant la fin de ce délai. En cochant la case avant le paiement, tu demandes l'accès immédiat.</p>
      <p>En cas de double paiement, de débit sans service, ou de service que nous ne pouvons pas fournir, contacte-nous : après vérification, les sommes dues sont remboursées dans un délai de trente jours au plus. Ces règles ne retirent aucun des droits que la loi te reconnaît.</p>

      <H>9. Règles de conduite</H>
      <p>Il est interdit :</p>
      <Liste items={[
        "d'utiliser un nom ou un message insultant ou trompeur ;",
        "de pirater, perturber ou contourner la sécurité ou le paiement ;",
        "de partager un accès Premium avec d'autres personnes ;",
        "de copier, diffuser ou revendre les contenus ;",
        "d'envoyer un contenu illégal ou choquant à l'IA ou dans une annonce.",
      ]} />
      <p>En cas de manquement, le contenu concerné peut être retiré et le compte suspendu.</p>

      <H>10. IA ReviseBF</H>
      <p>Ses réponses sont produites automatiquement et peuvent être fausses ou incomplètes. Vérifie-les avec ton cours. Le nombre de questions par jour est limité. N'envoie pas d'informations personnelles.</p>

      <H>11. Services éducatifs et professionnels</H>
      <Liste items={[
        "Le professionnel garantit que les informations et images de sa fiche sont exactes et qu'il a le droit de les publier.",
        "Une fiche est relue avant publication et peut être refusée ou retirée. Elle n'est visible que pendant un Premium professionnel actif.",
        "Le Premium professionnel ne garantit ni un nombre de demandes ni des revenus.",
        "Les demandes des élèves sont transmises par l'équipe. La prestation, son prix et son paiement se règlent entre les personnes concernées.",
        "RéviseBF ne garantit pas la qualité des prestations fournies en dehors de la plateforme.",
      ]} />

      <H>12. Propriété intellectuelle</H>
      <p>Les contenus de RéviseBF sont réservés à ton usage personnel de révision. Les sujets officiels restent la propriété de leurs auteurs.</p>

      <H>13. Disponibilité et responsabilité</H>
      <p>Le service peut être interrompu pour entretien, panne ou problème de réseau. Nous faisons le nécessaire pour le rétablir. Notre responsabilité s'apprécie dans les limites prévues par la loi.</p>

      <H>14. Données personnelles</H>
      <p>Voir la <Link to="/confidentialite" className={L}>politique de confidentialité</Link>.</p>

      <H>15. Changements des conditions</H>
      <p>Ces conditions peuvent évoluer. La date en haut de page est alors mise à jour. Les conditions acceptées lors d'un paiement restent applicables à la période payée. Tu peux les enregistrer ou les copier depuis cette page.</p>

      <H>16. Réclamations, langue et droit applicable</H>
      <p>Pour toute réclamation, écris-nous d'abord au <Contact /> : nous cherchons une solution à l'amiable. Le contrat est conclu en français et soumis au droit du Burkina Faso. À défaut d'accord, les juridictions compétentes du Burkina Faso peuvent être saisies.</p>
    </Page>
  ),
});
