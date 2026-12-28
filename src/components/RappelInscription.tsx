import { messageClair } from "@/lib/erreurs";
import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { useUser } from "@/lib/auth";
import { useEnLigne } from "@/lib/reseau";
import { signalerAppareil } from "@/lib/appareil";
import { useConsentement } from "@/lib/consentement";
import { activerNotifications, lireEtat, synchroniserJeton } from "@/lib/push";

const CLE_INSCRIPTION = "revisebf-rappel-ferme";   // valables pour la session en cours seulement
const CLE_NOTIF = "revisebf-notif-ferme";
const CLE_INVITE = "revisebf-invitation-vue";      // une invitation a déjà été montrée dans cette session
const CLE_GUIDE = "revisebf-guide-vu";             // même clé que le guide (Guide.tsx)
// Pages où l'on ne dérange pas : connexion, liens reçus par e-mail, quiz en cours.
const SANS_RAPPEL = ["/auth", "/confirmation", "/reset-password", "/mot-de-passe-oublie", "/quiz", "/compte"];

/**
 * 1) Signale discrètement l'appareil (compteur de l'admin) et garde le jeton de notification à jour.
 * 2) Propose d'activer les notifications (une fois par ouverture, jusqu'à ce que ce soit fait).
 * 3) Rappelle aux personnes non connectées de créer leur compte.
 */
export function RappelInscription() {
  const { user, pret } = useUser();
  const enLigne = useEnLigne();
  const choix = useConsentement();
  const { pathname } = useLocation();
  const [pret2, setPret2] = useState(false);           // lecture du stockage faite (évite un clignotement)
  const [guideVu, setGuideVu] = useState(false);
  const [ferme, setFerme] = useState({ inscription: true, notif: true, invite: false });
  const [etatNotif, setEtatNotif] = useState<ReturnType<typeof lireEtat>>("non-configure");
  const [msg, setMsg] = useState(""); const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    setFerme({
      inscription: sessionStorage.getItem(CLE_INSCRIPTION) === "1",
      notif: sessionStorage.getItem(CLE_NOTIF) === "1",
      invite: sessionStorage.getItem(CLE_INVITE) === "1",
    });
    setGuideVu(!!localStorage.getItem(CLE_GUIDE));
    setEtatNotif(lireEtat());
    setPret2(true);
  }, [pathname]);

  useEffect(() => {
    if (!pret) return;
    void signalerAppareil(user?.id ?? null);
    void synchroniserJeton(user?.id ?? null);
  }, [pret, user?.id]);

  const exclu = SANS_RAPPEL.some((p) => pathname.startsWith(p));
  const peutMontrer = !!choix && pret && pret2 && guideVu && enLigne && !exclu;
  const montreNotif = peutMontrer && (etatNotif === "a-activer" || !!msg) && !ferme.notif;
  const montreInscription = peutMontrer && !user && !ferme.inscription && !montreNotif && !ferme.invite;

  useEffect(() => { if (montreNotif) sessionStorage.setItem(CLE_INVITE, "1"); }, [montreNotif]);

  const coque = (enfants: React.ReactNode) => (
    <div className="fixed inset-x-0 bottom-0 z-30 px-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-4 shadow-xl animate-in slide-in-from-bottom">{enfants}</div>
    </div>
  );

  if (montreNotif) {
    const plusTard = () => { sessionStorage.setItem(CLE_NOTIF, "1"); setFerme((f) => ({ ...f, notif: true })); };
    const activer = async () => {
      setOccupe(true); setMsg("");
      try {
        const r = await activerNotifications();
        setEtatNotif(lireEtat());
        if (r.status === "denied") setMsg("Autorisation refusée. Tu pourras l'activer plus tard dans Paramètres.");
        else if (r.status !== "registered") setMsg("Impossible d'activer les notifications sur cet appareil.");
      } catch (e) { setMsg(messageClair(e)); }
      finally { setOccupe(false); }
    };
    return coque(
      <>
        <p className="flex items-center gap-2 font-display text-base font-bold"><Bell className="h-5 w-5 text-primary" /> Active les notifications</p>
        <p className="mt-1 text-sm text-muted-foreground">Reçois les annonces, les rappels de révision et les nouveaux cours. Ton téléphone te demandera « Autoriser » : touche Autoriser. Tu pourras les couper dans Paramètres.</p>
        {msg && <p className="mt-2 text-sm text-destructive">{msg}</p>}
        <div className="mt-3 flex gap-2">
          <button onClick={plusTard} className="btn-ghost flex-1 !py-2.5">Plus tard</button>
          <button onClick={() => void activer()} disabled={occupe} className="btn-primary flex-1 !py-2.5">{occupe ? "Activation…" : "Activer"}</button>
        </div>
      </>,
    );
  }

  if (montreInscription) {
    const plusTard = () => { sessionStorage.setItem(CLE_INSCRIPTION, "1"); setFerme((f) => ({ ...f, inscription: true })); };
    return coque(
      <>
        <p className="font-display text-base font-bold">Crée ton compte gratuit 🎓</p>
        <p className="mt-1 text-sm text-muted-foreground">Sauvegarde tes scores, joue en duel avec tes amis et accède aux cours en ligne.</p>
        <div className="mt-3 flex gap-2">
          <button onClick={plusTard} className="btn-ghost flex-1 !py-2.5">Plus tard</button>
          <Link to="/auth" search={{ next: pathname }} className="btn-primary flex-1 !py-2.5">Créer mon compte</Link>
        </div>
      </>,
    );
  }
  return null;
}
