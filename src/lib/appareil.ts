import { db } from "@/lib/db";

const CLE_ID = "revisebf-appareil";
const CLE_VU = "revisebf-appareil-vu";
const CLE_USER = "revisebf-appareil-user";
const DELAI_MS = 30 * 60 * 1000; // on ne signale pas plus d'une fois toutes les 30 minutes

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

/** Robots (aperçus de liens, moteurs de recherche, navigateurs automatisés) : ils ne sont jamais de vraies personnes. */
const ROBOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|prerender|preview|vercel|facebookexternalhit|whatsapp|telegram|curl|wget|python|node-fetch|axios|phantom|puppeteer|playwright|selenium/i;
export function estRobot(ua: string = typeof navigator === "undefined" ? "" : navigator.userAgent): boolean {
  if (ROBOT.test(ua)) return true;
  return typeof navigator !== "undefined" && (navigator as unknown as { webdriver?: boolean }).webdriver === true;
}

/**
 * Dit à la base « ce téléphone utilise l'application INSTALLÉE ». Silencieux en cas d'échec.
 * - Avec ou sans compte : une personne qui utilise l'application hors connexion compte aussi.
 * - Le site ouvert dans un navigateur (Chrome…) n'est PAS compté, ni les robots et aperçus de liens : seuls les
 *   téléphones où l'application est installée (ouverte depuis l'écran d'accueil) sont signalés.
 * - Un téléphone = un identifiant : l'ouvrir cent fois ne crée pas cent lignes (la base met à jour la même ligne).
 */
export async function signalerAppareil(userId: string | null = null) {
  if (typeof window === "undefined" || !navigator.onLine) return;
  if (estRobot() || !estInstalle()) return;
  const dejaLie = localStorage.getItem(CLE_USER) ?? "";
  const nouvelleConnexion = !!userId && dejaLie !== userId; // une connexion toute neuve est signalée tout de suite
  const dernier = Number(localStorage.getItem(CLE_VU) || 0);
  if (!nouvelleConnexion && Date.now() - dernier < DELAI_MS) return;
  localStorage.setItem(CLE_VU, String(Date.now()));
  try {
    const { error } = await db.rpc("signaler_appareil", {
      _id: identifiantAppareil(), _installe: true, _plateforme: plateformeDepuis(navigator.userAgent),
    });
    if (error) { localStorage.setItem(CLE_VU, "0"); return; }
    if (userId) localStorage.setItem(CLE_USER, userId);
  } catch { localStorage.setItem(CLE_VU, "0"); }
}
