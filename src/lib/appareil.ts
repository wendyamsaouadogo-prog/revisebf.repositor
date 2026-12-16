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
 * Dit à la base « ce COMPTE utilise l'application ».
 * - Seules les personnes connectées sont comptées (un visiteur sans compte, un robot ou un aperçu de lien ne comptent jamais).
 * - La base garde UNE seule ligne par compte (clé = identifiant du compte) : se reconnecter, changer de téléphone,
 *   vider les données ou ouvrir l'application cent fois ne crée jamais un second « utilisateur ».
 * Silencieux en cas d'échec.
 */
export async function signalerAppareil(userId: string | null = null) {
  if (typeof window === "undefined" || !navigator.onLine) return;
  if (!userId || estRobot()) return;
  const dejaLie = localStorage.getItem(CLE_USER) ?? "";
  const nouvelleConnexion = dejaLie !== userId;
  const dernier = Number(localStorage.getItem(CLE_VU) || 0);
  if (!nouvelleConnexion && Date.now() - dernier < DELAI_MS) return;
  localStorage.setItem(CLE_VU, String(Date.now()));
  try {
    const { error } = await db.rpc("signaler_utilisateur", {
      _appareil: identifiantAppareil(), _installe: estInstalle(), _plateforme: plateformeDepuis(navigator.userAgent),
    });
    if (error) { localStorage.setItem(CLE_VU, "0"); return; }
    localStorage.setItem(CLE_USER, userId);
  } catch { localStorage.setItem(CLE_VU, "0"); }
}
