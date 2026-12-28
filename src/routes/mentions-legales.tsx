import { seoPage } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AUTEUR, Copyright, Page } from "@/components/AppShell";

const WA = "https://wa.me/22657476724";

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-3 font-display text-base font-bold text-foreground">{children}</h2>;
}

export const Route = createFileRoute("/mentions-legales")({
  head: () => seoPage({ path: "/mentions-legales", title: "Mentions légales — RéviseBF", description: "Éditeur, hébergeur, contact et propriété intellectuelle de la plateforme de révision RéviseBF au Burkina Faso." }),
  component: () => (
    <Page title="Mentions légales" footer={<Copyright className="mt-6" />}>
      <p className="text-xs">Dernière mise à jour : décembre 2026</p>
      <H>Éditeur du site</H>
      <p>RéviseBF (www.revisebf.me) est édité par {AUTEUR}, Burkina Faso, qui en est aussi le directeur de la publication.</p>
      <H>Contact</H>
      <p>WhatsApp et téléphone : <a className="font-semibold text-primary" href={WA} target="_blank" rel="noreferrer">+226 57 47 67 24</a>.</p>
      <H>Hébergement</H>
      <p>Site hébergé par Vercel Inc. (vercel.com). Comptes et données stockés avec Supabase (supabase.com).</p>
      <H>Propriété intellectuelle</H>
      <p>Le nom RéviseBF, le logo, les textes, les questions et les documents produits par RéviseBF sont protégés. Toute reproduction ou revente sans autorisation écrite est interdite. Les sujets d'examens officiels restent la propriété de leurs auteurs.</p>
      <H>Données personnelles</H>
      <p>Voir la <Link to="/confidentialite" className="font-semibold text-primary">politique de confidentialité</Link>. Au Burkina Faso, l'autorité de protection des données est la Commission de l'Informatique et des Libertés (CIL).</p>
    </Page>
  ),
});
