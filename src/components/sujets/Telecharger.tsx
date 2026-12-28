import { Link } from "@tanstack/react-router";
import { Crown, Download } from "lucide-react";
import { useState } from "react";
import type { EtatAcces } from "@/lib/abonnement";

/** « Bac 2024 — Énoncé » + extension du fichier stocké : un nom lisible et accepté par tous les téléphones. */
export function nomTelechargement(titre: string, extension: string) {
  const base = titre.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "sujet";
  const ext = extension.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5);
  return ext ? `${base}.${ext}` : base;
}

/**
 * Bouton « Télécharger » d'un fichier de sujet.
 * Abonné : le fichier est enregistré sur le téléphone. Sinon : on invite à s'abonner (même pour un sujet gratuit).
 */
export function BoutonTelecharger({ acces, url, texte, nom }: { acces: EtatAcces; url?: string | null; texte?: string; nom: string }) {
  const [invite, setInvite] = useState(false);
  const verification = !acces.acces && acces.chargement;
  const pret = texte !== undefined || !!url;

  const telecharger = () => {
    if (!acces.acces) {
      // La vérification a pu échouer (réseau) : on réessaie, au lieu de laisser un abonné bloqué.
      if (acces.erreur) void acces.recharger();
      setInvite(true);
      return;
    }
    // Sujet écrit à la main : enregistré en fichier texte (le « \ufeff » garde les accents).
    const lien = texte !== undefined ? URL.createObjectURL(new Blob(["\ufeff", texte], { type: "text/plain;charset=utf-8" })) : url!;
    const a = document.createElement("a");
    a.href = lien; a.download = nom;
    document.body.appendChild(a); a.click(); a.remove();
    if (texte !== undefined) setTimeout(() => URL.revokeObjectURL(lien), 60_000);
  };

  return (
    <div className="mt-3">
      <button type="button" onClick={telecharger} disabled={!pret || verification} className="btn-ghost w-full">
        <Download className="h-4 w-4" /> {verification ? "Vérification…" : "Télécharger"}
      </button>
      {invite && !acces.acces && (
        <div role="alert" className="mt-2 space-y-2 rounded-xl border border-primary/30 bg-muted/70 p-3 text-center">
          {acces.erreur ? (
            <p className="text-sm">Impossible de vérifier ton abonnement. Vérifie ta connexion et réessaie.</p>
          ) : (
            <>
              <p className="text-sm font-semibold">Abonne-toi pour télécharger ce fichier.</p>
              <p className="text-xs text-muted-foreground">Le téléchargement est réservé aux abonnés Premium.</p>
              <Link to="/abonnement" search={{ retour: "/sujets" }} className="btn-primary w-full"><Crown className="h-4 w-4" /> S'abonner</Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
