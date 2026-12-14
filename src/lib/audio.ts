// Sons de l'application. Fichiers servis depuis /public/sons : fonctionne sur n'importe quel hébergeur (Vercel, etc.).
//
// Règle d'or : dès qu'on QUITTE l'application (bouton accueil, autre application, écran verrouillé),
// tout le son s'arrête. Il reprend quand on revient (si la musique est activée).
// On utilise l'API « Web Audio » et non une balise <audio> : Android n'affiche alors AUCUN badge
// « musique en cours » dans la barre de notifications et ne laisse pas le son tourner en arrière-plan.
import { EVT_REGLAGES, getSettings, saveSettings } from "@/lib/progress";

const URL_MUSIQUE = "/sons/music.mp3";
const URL_OVATION_COURTE = "/sons/cheer-short.mp3";
const URL_OVATION_LONGUE = "/sons/cheer-long.mp3";
const URL_ECHEC = "/sons/fail.mp3";
const VOLUME_MUSIQUE = 0.6;
const VOLUME_EFFETS = 1.6;

let ctx: AudioContext | null = null;
let gainMusique: GainNode | null = null;
let sourceMusique: AudioBufferSourceNode | null = null;
let secours: HTMLAudioElement | null = null; // uniquement si le navigateur n'a pas Web Audio
const tampons = new Map<string, Promise<AudioBuffer | null>>();
const effets = new Set<AudioBufferSourceNode>();
const listeners = new Set<() => void>();
let ecouteInstallee = false;

const enPremierPlan = () => typeof document === "undefined" || document.visibilityState === "visible";
/** La musique doit-elle jouer en ce moment ? (activée dans les réglages ET application au premier plan) */
const voulue = () => getSettings().musique && enPremierPlan();

function contexte(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  gainMusique = ctx.createGain();
  gainMusique.gain.value = VOLUME_MUSIQUE;
  gainMusique.connect(ctx.destination);
  return ctx;
}

/** Télécharge et décode un son une seule fois (le service worker le garde aussi pour le hors ligne). */
function tampon(url: string): Promise<AudioBuffer | null> {
  const c = contexte();
  if (!c) return Promise.resolve(null);
  let p = tampons.get(url);
  if (!p) {
    p = fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then((b) => c.decodeAudioData(b))
      .catch(() => { tampons.delete(url); return null; }); // échec : on réessaiera plus tard
    tampons.set(url, p);
  }
  return p;
}

async function demarrerMusique() {
  const c = contexte();
  if (!c || !gainMusique || sourceMusique) return;
  const t = await tampon(URL_MUSIQUE);
  if (!t || sourceMusique || !voulue()) return; // la situation a pu changer pendant le chargement
  const s = c.createBufferSource();
  s.buffer = t; s.loop = true; s.connect(gainMusique); s.start();
  sourceMusique = s;
}

function arreterMusique() {
  if (!sourceMusique) return;
  try { sourceMusique.stop(); } catch { /* déjà arrêtée */ }
  sourceMusique.disconnect();
  sourceMusique = null;
}

function arreterEffets() {
  for (const s of effets) { try { s.stop(); } catch { /* déjà terminé */ } }
  effets.clear();
}

/** On quitte l'application : plus aucun son. */
function toutCouper() {
  arreterEffets();
  arreterMusique(); // double sécurité : même si le téléphone ignore « suspend », plus aucune source ne joue
  secours?.pause();
  void ctx?.suspend().catch(() => {});
}

/** Aligne le son sur les réglages et sur la présence au premier plan. */
export function maj() {
  const c = contexte();
  if (!c) { // navigateur sans Web Audio : balise <audio>, mise en pause dès qu'on quitte l'application
    if (typeof Audio === "undefined") return;
    secours ??= Object.assign(new Audio(URL_MUSIQUE), { loop: true, volume: VOLUME_MUSIQUE });
    if (voulue()) void secours.play().catch(() => {}); else secours.pause();
    return;
  }
  if (!enPremierPlan()) { toutCouper(); return; }
  void c.resume().catch(() => {});
  if (getSettings().musique) void demarrerMusique(); else arreterMusique();
}

/** Un réglage vient de changer (page Paramètres ou bouton du haut) : on applique tout de suite. */
function reglagesChanges() {
  if (!getSettings().sons) arreterEffets(); // « Sons et ovations » désactivé : on coupe aussi ce qui joue en ce moment
  maj();                                    // « Musique de fond » : démarre ou coupe la musique
  listeners.forEach((l) => l());            // met à jour le bouton musique et la page Paramètres
}

function installerEcoute() {
  if (ecouteInstallee || typeof document === "undefined") return;
  ecouteInstallee = true;
  window.addEventListener(EVT_REGLAGES, reglagesChanges);
  window.addEventListener("storage", (e) => { if (e.key === "hg-bf-settings") reglagesChanges(); }); // autre onglet
  document.addEventListener("visibilitychange", maj);
  window.addEventListener("pagehide", toutCouper);
  window.addEventListener("pageshow", maj);
}

/** Démarre la musique au premier toucher (les navigateurs bloquent le son avant un geste de l'utilisateur). */
export function initMusique() {
  if (typeof window === "undefined") return;
  installerEcoute();
  maj();
  const go = () => {
    maj();
    window.removeEventListener("pointerdown", go);
    window.removeEventListener("keydown", go);
  };
  window.addEventListener("pointerdown", go);
  window.addEventListener("keydown", go);
}

/** Conservé pour compatibilité : la musique ne dépend plus du jeu. */
export function setEnJeu(_v: boolean) { maj(); }

export function musiqueActive() { return getSettings().musique; }
export function basculerMusique() {
  const s = getSettings();
  saveSettings({ ...s, musique: !s.musique }); // saveSettings prévient l'audio : musique démarrée ou coupée aussitôt
}
export function onMusique(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }

/** Ovation (bonne réponse) ou son d'échec moqueur (mauvaise réponse). */
export function foule(ok: boolean, long = false) {
  if (typeof window === "undefined" || !getSettings().sons || !enPremierPlan()) return;
  const c = contexte();
  if (!c) return;
  const url = ok ? (long ? URL_OVATION_LONGUE : URL_OVATION_COURTE) : URL_ECHEC;
  void (async () => {
    void c.resume().catch(() => {});
    const t = await tampon(url);
    if (!t || !enPremierPlan()) return;
    const s = c.createBufferSource();
    const g = c.createGain();
    g.gain.value = VOLUME_EFFETS;
    s.buffer = t; s.connect(g); g.connect(c.destination);
    effets.add(s);
    s.onended = () => { effets.delete(s); s.disconnect(); g.disconnect(); };
    s.start();
  })();
}
