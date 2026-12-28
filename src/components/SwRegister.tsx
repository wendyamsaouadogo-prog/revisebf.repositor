import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

/**
 * Enregistre le service worker (/sw.js) : mode hors ligne + notifications.
 * - Une fois l'appli ouverte avec Internet, il télécharge tout en arrière-plan.
 * - Quand on touche une notification, il demande à la page d'ouvrir le bon écran.
 */
export function SwRegister() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (!import.meta.env.PROD) return; // pas de cache pendant le développement

    const surMessage = (e: MessageEvent) => {
      const d = e.data as { type?: string; url?: string } | undefined;
      if (d?.type === "OUVRIR" && typeof d.url === "string" && d.url.startsWith("/")) router.history.push(d.url);
    };
    navigator.serviceWorker.addEventListener("message", surMessage);

    const precharger = async () => {
      if (!navigator.onLine) return;
      try {
        const reg = await navigator.serviceWorker.ready;
        const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
        reg.active?.postMessage({ type: "PRECHARGER", sons: !(c?.saveData || c?.effectiveType?.includes("2g")) });
      } catch { /* sans importance : le cache se remplira à la prochaine ouverture */ }
    };
    const demarrer = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js");
      } catch (e) {
        console.warn("Service worker non enregistré", e);
        return;
      }
      setTimeout(() => void precharger(), 8000); // après l'affichage
    };
    const surRetourReseau = () => void precharger();

    if (document.readyState === "complete") void demarrer();
    else window.addEventListener("load", () => void demarrer(), { once: true });
    window.addEventListener("online", surRetourReseau);

    return () => {
      navigator.serviceWorker.removeEventListener("message", surMessage);
      window.removeEventListener("online", surRetourReseau);
    };
  }, [router]);

  return null;
}
