import { db } from "@/lib/db";

// Les noms « VITE_FIREBASE_* » sont les nouveaux, les anciens noms « LOVABLE_CONNECTOR » restent acceptés.
const e = import.meta.env;
const apiKey = (e["VITE_FIREBASE_API_KEY"] ?? e["VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_WEB_API_KEY"] ?? "") as string;
const projectId = (e["VITE_FIREBASE_PROJECT_ID"] ?? e["VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_PROJECT_ID"] ?? "") as string;
const appId = (e["VITE_FIREBASE_APP_ID"] ?? e["VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_APP_ID"] ?? "") as string;
const vapidKey = (e["VITE_FIREBASE_VAPID_KEY"] ?? e["VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_VAPID_KEY"] ?? "") as string;
const config = { apiKey, projectId, appId, messagingSenderId: appId.split(":")[1] ?? "" };

const CLE_ETAT = "revisebf-notifs";            // « off » quand la personne les a coupées dans les paramètres
const CLE_TOKEN = "revisebf-push-token";
const CLE_RETRAIT = "revisebf-push-retrait";   // jeton à retirer de la base dès qu'il y a du réseau
const CLE_SYNC = "revisebf-push-sync";
const CLE_SYNC_USER = "revisebf-push-sync-user";
const DELAI_SYNC_MS = 12 * 60 * 60 * 1000;

export type Etat = "non-configure" | "non-supporte" | "refuse" | "desactive" | "active" | "a-activer";
export type PushResult =
  | { status: "registered"; token: string }
  | { status: "not-configured" | "unsupported" | "open-in-new-tab" | "denied" };

export const configurationComplete = () => !!(apiKey && projectId && appId && vapidKey && config.messagingSenderId);
export const notificationsSupportees = () =>
  typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;

/** Où en sont les notifications sur ce téléphone ? (lecture instantanée, sans réseau) */
export function lireEtat(): Etat {
  if (!configurationComplete()) return "non-configure";
  if (!notificationsSupportees()) return "non-supporte";
  if (Notification.permission === "denied") return "refuse";
  if (localStorage.getItem(CLE_ETAT) === "off") return "desactive";
  return Notification.permission === "granted" ? "active" : "a-activer";
}

async function obtenirJeton(): Promise<string> {
  const reg = await navigator.serviceWorker.register("/sw.js"); // un seul service worker : hors ligne + notifications
  await navigator.serviceWorker.ready;
  const { initializeApp, getApps } = await import("firebase/app");
  const { getMessaging, getToken } = await import("firebase/messaging");
  const messaging = getMessaging(getApps()[0] ?? initializeApp(config));
  return getToken(messaging, { vapidKey, serviceWorkerRegistration: reg });
}

async function enregistrerEnBase(token: string) {
  const { identifiantAppareil } = await import("@/lib/appareil");
  await db.rpc("enregistrer_jeton", { _token: token, _appareil: identifiantAppareil() });
}

/** Active les notifications (à appeler après un clic : le téléphone demande alors « Autoriser ? »). */
export async function activerNotifications(): Promise<PushResult> {
  if (!configurationComplete()) return { status: "not-configured" };
  if (!notificationsSupportees()) return { status: "unsupported" };
  if (window.top !== window.self) return { status: "open-in-new-tab" };
  const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (perm !== "granted") return { status: "denied" };
  localStorage.removeItem(CLE_ETAT);
  const token = await obtenirJeton();
  if (!token) return { status: "denied" };
  localStorage.setItem(CLE_TOKEN, token);
  await enregistrerEnBase(token);
  localStorage.setItem(CLE_SYNC, String(Date.now()));
  return { status: "registered", token };
}

/** Coupe les notifications : plus aucun envoi vers ce téléphone. */
export async function desactiverNotifications() {
  localStorage.setItem(CLE_ETAT, "off");
  const token = localStorage.getItem(CLE_TOKEN);
  localStorage.removeItem(CLE_TOKEN);
  if (!token) return;
  try {
    const { error } = await db.rpc("retirer_jeton", { _token: token });
    if (error) throw error;
  } catch { localStorage.setItem(CLE_RETRAIT, token); } // pas de réseau : on réessaiera plus tard
  try {
    const { getApps } = await import("firebase/app");
    const { getMessaging, deleteToken } = await import("firebase/messaging");
    const app = getApps()[0];
    if (app) await deleteToken(getMessaging(app));
  } catch { /* le jeton est déjà désactivé en base */ }
}

/**
 * À chaque ouverture : si les notifications sont acceptées, on s'assure que le téléphone est bien enregistré
 * en base (et relié au compte après une connexion). Silencieux, au plus toutes les 12 h.
 */
export async function synchroniserJeton(userId: string | null = null) {
  if (typeof window === "undefined" || !navigator.onLine) return;
  try {
    const retrait = localStorage.getItem(CLE_RETRAIT);
    if (retrait) {
      const { error } = await db.rpc("retirer_jeton", { _token: retrait });
      if (!error) localStorage.removeItem(CLE_RETRAIT);
    }
    if (lireEtat() !== "active") return;
    const connexionNeuve = !!userId && (localStorage.getItem(CLE_SYNC_USER) ?? "") !== userId;
    const dernier = Number(localStorage.getItem(CLE_SYNC) || 0);
    if (!connexionNeuve && Date.now() - dernier < DELAI_SYNC_MS) return;
    const token = await obtenirJeton();
    if (!token) return;
    localStorage.setItem(CLE_TOKEN, token);
    await enregistrerEnBase(token);
    localStorage.setItem(CLE_SYNC, String(Date.now()));
    if (userId) localStorage.setItem(CLE_SYNC_USER, userId);
  } catch { /* on réessaiera à la prochaine ouverture */ }
}
