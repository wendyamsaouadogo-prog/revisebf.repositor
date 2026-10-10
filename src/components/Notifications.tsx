import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { activerNotifications, desactiverNotifications, lireEtat, type Etat } from "@/lib/push";
import { envoyerNotification } from "@/lib/push.functions";

const TEXTE: Record<Etat, string> = {
  "non-configure": "Les notifications ne sont pas encore configurées sur le serveur.",
  "non-supporte": "Ton téléphone ou ton navigateur ne gère pas les notifications. Ouvre l'application installée.",
  refuse: "Les notifications sont bloquées par ton téléphone. Ouvre les réglages du navigateur → Notifications du site → Autoriser, puis reviens ici.",
  desactive: "Les notifications sont désactivées. Tu ne reçois plus d'annonces ni de rappels.",
  active: "Tu reçois les annonces, rappels et nouveautés de RéviseBF.",
  "a-activer": "Active-les pour ne rien manquer : annonces, rappels et nouveaux cours.",
};

/** Interrupteur des notifications (Paramètres). */
export function Notifications() {
  const [etat, setEtat] = useState<Etat | null>(null);
  const [info, setInfo] = useState("");
  const [occupe, setOccupe] = useState(false);
  useEffect(() => { setEtat(lireEtat()); }, []);
  if (!etat) return null;

  const actif = etat === "active";
  const bascule = async () => {
    setOccupe(true); setInfo("");
    try {
      if (actif) { await desactiverNotifications(); setEtat(lireEtat()); return; }
      const r = await activerNotifications();
      setEtat(lireEtat());
      if (r.status === "open-in-new-tab") setInfo("Ouvre l'application installée (ou un nouvel onglet) pour les activer.");
      else if (r.status === "denied") setInfo("Autorisation refusée. Tu peux la donner dans les réglages du navigateur.");
    } catch (e) {
      setInfo("Erreur : " + (e instanceof Error ? e.message : String(e)));
    } finally { setOccupe(false); }
  };
  const tester = async () => {
    setOccupe(true); setInfo("");
    try {
      const token = localStorage.getItem("revisebf-push-token");
      if (!token) { setInfo("Pas encore de jeton : désactive puis réactive les notifications."); return; }
      await envoyerNotification({ data: { token } });
      setInfo("✅ Test envoyé : regarde ta barre de notifications.");
    } catch (e) {
      setInfo("Le test a échoué : " + (e instanceof Error ? e.message : String(e)));
    } finally { setOccupe(false); }
  };
  const bloque = etat === "non-configure" || etat === "non-supporte" || etat === "refuse";
  return (
    <div className="feature-card space-y-3">
      <div className="flex items-center gap-3">
        {actif ? <Bell className="h-5 w-5 text-primary" /> : <BellOff className="h-5 w-5 text-muted-foreground" />}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Notifications</p>
          <p className="text-xs text-muted-foreground">{TEXTE[etat]}</p>
        </div>
        <button
          role="switch" aria-checked={actif} aria-label="Notifications" disabled={occupe || bloque} onClick={() => void bascule()}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${actif ? "bg-primary" : "bg-muted-foreground/40"}`}
        >
          <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${actif ? "left-[1.4rem]" : "left-0.5"}`} />
        </button>
      </div>
      {actif && <button onClick={() => void tester()} disabled={occupe} className="btn-ghost w-full !py-2 text-xs">M'envoyer une notification de test</button>}
      {info && <p className="text-xs text-muted-foreground">{info}</p>}
    </div>
  );
}
