import { seoPage, NOINDEX } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { Page } from "@/components/AppShell";

const WA = "https://wa.me/22657476724?text=" + encodeURIComponent("Bonjour, j'ai une question sur RéviseBF.");

export const Route = createFileRoute("/aide")({
  head: () => seoPage({ path: "/aide", title: "Aide et contact — RéviseBF", description: "Comment utiliser RéviseBF pour réviser tes cours, et comment contacter l'équipe sur WhatsApp en cas de question ou de problème." }),
  component: () => (
    <Page title="Aide / Contact">
      <a href={WA} target="_blank" rel="noreferrer" className="btn-primary w-full"><MessageCircle className="h-4 w-4" /> Nous écrire sur WhatsApp · 57 47 67 24</a>
      <h2 className="pt-2 font-display text-base font-bold text-foreground">Questions fréquentes</h2>
      <p><b className="text-foreground">Réviser une leçon :</b> menu → Réviser par classe → ta classe → ta matière → une leçon. Choisis ensuite combien de questions tu veux faire.</p>
      <p><b className="text-foreground">Mode classique :</b> choisis classe et matière, les questions de toutes les leçons sont mélangées.</p>
      <p><b className="text-foreground">Duel en ligne :</b> connecte-toi, crée un duel et envoie le code à tes amis. Quand tout le monde est dans le salon, lance le duel. Le classement s'affiche à la fin.</p>
      <p><b className="text-foreground">Partager mon résultat :</b> à la fin d'un quiz, appuie sur « Partager » ou « Enregistrer l'image ».</p>
      <p><b className="text-foreground">Tu rencontres un souci ?</b> Écris-nous sur WhatsApp au <a className="font-semibold text-primary" href={WA} target="_blank" rel="noreferrer">+226 57 47 67 24</a> et on t'aide rapidement. Merci !</p>
    </Page>
  ),
});
