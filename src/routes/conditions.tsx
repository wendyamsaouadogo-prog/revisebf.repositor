import { seoPage } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AUTEUR, Copyright, Page } from "@/components/AppShell";

const WA = "https://wa.me/22657476724";

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-3 font-display text-base font-bold text-foreground">{children}</h2>;
}

export const Route = createFileRoute("/conditions")({
  head: () => seoPage({ path: "/conditions", title: "Conditions générales d'utilisation — RéviseBF", description: "Les règles d'utilisation de RéviseBF : compte, contenus, abonnement Premium, paiement Mobile Money, IA et services éducatifs." }),
  component: () => (
    <Page title="Conditions générales d'utilisation" footer={<Copyright className="mt-6" />}>
      <p className="text-xs">Dernière mise à jour : décembre 2026</p>
      <p>En utilisant RéviseBF, tu acceptes ces règles. Si tu es mineur, lis-les avec un parent ou un tuteur.</p>
      <H>1. Le service</H>
      <p>RéviseBF propose des quiz, des cours, des duels, des sujets, une assistance par IA et un annuaire de services éducatifs. C'est une aide à la révision : elle ne remplace pas les cours ni l'enseignant et ne garantit aucun résultat aux examens. Une erreur peut exister : signale-la nous.</p>
      <H>2. Ton compte</H>
      <p>Donne une adresse e-mail valide, garde ton mot de passe secret et n'utilise pas le compte d'une autre personne. Un compte utilisé pour tricher, nuire ou contourner le paiement peut être suspendu.</p>
      <H>3. Règles de conduite</H>
      <p>Pas de nom ou de message insultant, pas de tentative de piratage, pas de copie ni de revente des contenus, et aucun envoi de contenu illégal à l'IA ou dans les annonces.</p>
      <H>4. Premium et paiement</H>
      <p>Le prix et la durée de chaque formule sont affichés dans la page <Link to="/abonnement" className="font-semibold text-primary">Premium</Link> avant le paiement. Le paiement se fait par Mobile Money et l'accès est activé après vérification. RéviseBF ne demande jamais ton code PIN. En cas d'erreur ou de paiement sans activation, contacte-nous avec la référence de la transaction.</p>
      <p>Un père, une mère ou un tuteur doit donner son accord avant le paiement fait par ou pour un mineur.</p>
      <H>5. IA ReviseBF</H>
      <p>Ses réponses peuvent être fausses ou incomplètes. Vérifie toujours avec ton cours. L'utilisation est limitée chaque jour.</p>
      <H>6. Services éducatifs</H>
      <p>Les professionnels sont responsables des informations de leurs annonces. RéviseBF les relit avant publication, mais ne garantit pas la qualité de leurs prestations. Un élève mineur ne doit jamais rencontrer un prestataire sans l'accord et la présence ou le suivi d'un parent.</p>
      <H>7. Disponibilité et changements</H>
      <p>Le service peut être interrompu pour entretien ou panne. Ces conditions peuvent évoluer : la date ci-dessus est alors mise à jour. Le droit du Burkina Faso s'applique.</p>
      <H>Contact</H>
      <p>Une question ? WhatsApp : <a className="font-semibold text-primary" href={WA} target="_blank" rel="noreferrer">+226 57 47 67 24</a>.</p>
    </Page>
  ),
});
