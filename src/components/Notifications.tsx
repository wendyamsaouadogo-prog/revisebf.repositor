import { useState } from "react";
import { Bell } from "lucide-react";
import { activerNotifications } from "@/lib/push";
import { envoyerNotification } from "@/lib/push.functions";

const MSG: Record<string, string> = {
  "not-configured": "Les notifications ne sont pas encore configurées.",
  unsupported: "Ton téléphone ou navigateur ne prend pas en charge les notifications.",
  "open-in-new-tab": "Ouvre l'application installée (ou dans un nouvel onglet) pour activer les notifications.",
  denied: "Notifications refusées. Autorise-les dans les réglages du navigateur pour ce site.",
};

export function Notifications() {
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const activer = async () => {
    setBusy(true); setInfo("");
    try {
      const r = await activerNotifications();
      if (r.status !== "registered") { setInfo(MSG[r.status] ?? ""); return; }
      await envoyerNotification({ data: { token: r.token, title: "RéviseBF", body: "Les notifications sont activées 🎉" } });
      setInfo("✅ Notifications activées ! Tu viens d'en recevoir une.");
    } catch (e) {
      setInfo("Erreur : " + (e instanceof Error ? e.message : String(e)));
    } finally { setBusy(false); }
  };
  return (
    <div className="feature-card space-y-2">
      <button onClick={activer} disabled={busy} className="btn-primary w-full">
        <Bell className="h-4 w-4" /> {busy ? "Activation…" : "Activer les notifications"}
      </button>
      {info && <p className="text-sm text-muted-foreground">{info}</p>}
    </div>
  );
}
