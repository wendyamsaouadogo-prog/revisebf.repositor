import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { useUser } from "@/lib/auth";
import { useEnLigne } from "@/lib/reseau";
import { signalerAppareil } from "@/lib/appareil";

const CLE_FERME = "revisebf-rappel-ferme"; // valable pour la session en cours seulement
const CLE_GUIDE = "revisebf-guide-vu";     // même clé que le guide (Guide.tsx)
// Pages où l'on ne dérange pas : connexion, liens reçus par e-mail, quiz en cours.
const SANS_RAPPEL = ["/auth", "/confirmation", "/reset-password", "/mot-de-passe-oublie", "/quiz", "/compte"];

/**
 * 1) Signale discrètement l'appareil à la base (compteur d'utilisateurs de l'admin, même sans compte).
 * 2) Rappelle aux personnes non connectées de créer leur compte, à chaque ouverture de l'application.
 */
export function RappelInscription() {
  const { user, pret } = useUser();
  const enLigne = useEnLigne();
  const { pathname } = useLocation();
  const [ferme, setFerme] = useState(true); // caché tant qu'on n'a pas lu le stockage (évite un clignotement)
  const [guideVu, setGuideVu] = useState(false);

  useEffect(() => {
    setFerme(sessionStorage.getItem(CLE_FERME) === "1");
    setGuideVu(!!localStorage.getItem(CLE_GUIDE));
  }, [pathname]);

  useEffect(() => {
    if (!pret) return;
    void signalerAppareil(user?.id ?? null);
  }, [pret, user?.id]);

  if (!pret || user || ferme || !enLigne || !guideVu) return null;
  if (SANS_RAPPEL.some((p) => pathname.startsWith(p))) return null;

  const plusTard = () => { sessionStorage.setItem(CLE_FERME, "1"); setFerme(true); };
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 px-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-4 shadow-xl animate-in slide-in-from-bottom">
        <p className="font-display text-base font-bold">Crée ton compte gratuit 🎓</p>
        <p className="mt-1 text-sm text-muted-foreground">Sauvegarde tes scores, joue en duel avec tes amis et accède aux cours en ligne.</p>
        <div className="mt-3 flex gap-2">
          <button onClick={plusTard} className="btn-ghost flex-1 !py-2.5">Plus tard</button>
          <Link to="/auth" search={{ next: pathname }} className="btn-primary flex-1 !py-2.5">Créer mon compte</Link>
        </div>
      </div>
    </div>
  );
}
