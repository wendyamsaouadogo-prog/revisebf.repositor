import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { choisir, useConsentement } from "@/lib/consentement";

/** Mesure d'audience Vercel (sans cookie), chargée seulement si la personne accepte. */
function chargerMesure() {
  if (!import.meta.env.PROD || document.getElementById("mesure-audience")) return;
  const w = window as unknown as { va?: (...a: unknown[]) => void; vaq?: unknown[] };
  w.va ??= (...a: unknown[]) => { (w.vaq ??= []).push(a); };
  const s = document.createElement("script");
  s.id = "mesure-audience"; s.defer = true; s.src = "/_vercel/insights/script.js";
  document.head.appendChild(s);
}

export function Consentement() {
  const choix = useConsentement();
  useEffect(() => { if (choix === "oui") chargerMesure(); }, [choix]);
  if (choix !== "") return null;
  return (
    <div role="region" aria-label="Choix sur la mesure d'audience" className="fixed inset-x-0 bottom-0 z-50 px-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto flex max-w-2xl flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-xl sm:flex-row sm:items-center">
        <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
          RéviseBF garde des informations sur ton téléphone pour fonctionner. Avec ton accord, nous mesurons aussi les visites, de façon anonyme. <Link to="/confidentialite" className="font-semibold text-primary underline">En savoir plus</Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => choisir("non")} className="btn-ghost flex-1 !py-2.5">Refuser</button>
          <button onClick={() => choisir("oui")} className="btn-primary flex-1 !py-2.5">Accepter</button>
        </div>
      </div>
    </div>
  );
}
