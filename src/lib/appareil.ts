import { db } from "@/lib/db";

const CLE_ID = "revisebf-appareil";
const CLE_VU = "revisebf-appareil-vu";
const CLE_USER = "revisebf-appareil-user";
const DELAI_MS = 10 * 60 * 1000; // on ne signale pas plus d'une fois toutes les 10 minutes

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function nouvelUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const h = "0123456789abcdef";
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return h[c === "x" ? r : (r & 3) | 8] ?? "0";
  });
}

/** Identifiant aléatoire de ce téléphone (créé une seule fois, sans lien avec la personne). */
export function identifiantAppareil(): string {
  let id = localStorage.getItem(CLE_ID);
  if (!id || !UUID.test(id)) { id = nouvelUuid(); localStorage.setItem(CLE_ID, id); }
  return id;
}

export function plateformeDepuis(ua: string): string {
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  return "autre";
}

/** true quand l'application est ouverte depuis l'écran d'accueil (installée). */
export function estInstalle(): boolean {
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  return !!(navigator as unknown as { standalone?: boolean }).standalone;
}

/** Dit à la base « cet appareil utilise l'application ». Silencieux en cas d'échec. */
export async function signalerAppareil(userId: string | null = null) {
  if (typeof window === "undefined" || !navigator.onLine) return;
  const dejaLie = localStorage.getItem(CLE_USER) ?? "";
  const nouvelleConnexion = !!userId && dejaLie !== userId; // une connexion toute neuve est signalée tout de suite
  const dernier = Number(localStorage.getItem(CLE_VU) || 0);
  if (!nouvelleConnexion && Date.now() - dernier < DELAI_MS) return;
  localStorage.setItem(CLE_VU, String(Date.now()));
  try {
    const { error } = await db.rpc("signaler_appareil", {
      _id: identifiantAppareil(), _installe: estInstalle(), _plateforme: plateformeDepuis(navigator.userAgent),
    });
    if (error) { localStorage.setItem(CLE_VU, "0"); return; }
    if (userId) localStorage.setItem(CLE_USER, userId);
  } catch { localStorage.setItem(CLE_VU, "0"); }
}
