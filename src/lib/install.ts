import { useCallback, useEffect, useState } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type AvecBip = { __bip?: BIPEvent | null };

/** L'application est-elle déjà ouverte comme une application installée ? */
export function estInstallee(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  return !!(navigator as unknown as { standalone?: boolean }).standalone;
}

/**
 * Gère l'installation de l'application (PWA).
 * - L'application reste utilisable dans le navigateur, sans installation obligatoire.
 * - Sur Android/Chrome : « installer » ouvre la fenêtre d'installation du téléphone.
 * - Sur iPhone ou si Chrome ne propose rien : on affiche les étapes à suivre.
 */
export function useInstall() {
  const [prompt, setPrompt] = useState<BIPEvent | null>(null);
  const [installee, setInstallee] = useState(false);
  const [pret, setPret] = useState(false);
  const isIOS = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    setInstallee(estInstallee());
    setPret(true);
    const w = window as unknown as AvecBip;
    if (w.__bip) setPrompt(w.__bip);
    const onPrompt = (e: Event) => { e.preventDefault(); w.__bip = e as BIPEvent; setPrompt(e as BIPEvent); };
    const onInstalled = () => { setInstallee(true); setPrompt(null); w.__bip = null; };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const installer = useCallback(async () => {
    if (!prompt) return false;
    const evt = prompt;
    setPrompt(null); // un événement ne peut servir qu'une fois
    (window as unknown as AvecBip).__bip = null;
    try {
      await evt.prompt();
      const { outcome } = await evt.userChoice;
      if (outcome === "accepted") { setInstallee(true); return true; }
    } catch (e) { console.warn("Installation impossible", e); }
    return false;
  }, [prompt]);

  return { pret, installee, peutInstaller: !!prompt, installer, isIOS };
}

const CLE_INVITE = "revisebf-install-invite";
const PAUSE_MS = 3 * 24 * 3600 * 1000; // on ne redemande pas avant 3 jours

export function invitationRepoussee(): boolean {
  try { return Date.now() - Number(localStorage.getItem(CLE_INVITE) ?? 0) < PAUSE_MS; } catch { return false; }
}
export function repousserInvitation() {
  try { localStorage.setItem(CLE_INVITE, String(Date.now())); } catch { /* stockage indisponible */ }
}
