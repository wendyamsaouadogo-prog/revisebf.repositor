// Fichiers servis depuis /public/sons : fonctionne sur n'importe quel hébergeur (Vercel, etc.).
const music = { url: "/sons/music.mp3" };
const cheerShort = { url: "/sons/cheer-short.mp3" };
const cheerLong = { url: "/sons/cheer-long.mp3" };
const fail = { url: "/sons/fail.mp3" };
import { getSettings, saveSettings } from "@/lib/progress";

let bg: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();
let deverrouille = false;

function fond() {
  if (typeof window === "undefined") return null;
  if (!bg) { bg = new Audio(music.url); bg.loop = true; bg.volume = 0.25; }
  return bg;
}

/** Joue la musique partout dans l'app dès qu'elle est activée. */
export function maj() {
  const a = fond(); if (!a) return;
  if (getSettings().musique) a.play().catch(() => {});
  else a.pause();
}

/** Démarre la musique au premier toucher (les navigateurs bloquent l'autoplay). */
export function initMusique() {
  if (typeof window === "undefined" || deverrouille) return;
  deverrouille = true;
  maj();
  const go = () => { maj(); window.removeEventListener("pointerdown", go); window.removeEventListener("keydown", go); };
  window.addEventListener("pointerdown", go);
  window.addEventListener("keydown", go);
}

/** Conservé pour compatibilité : la musique ne dépend plus du jeu. */
export function setEnJeu(_v: boolean) { maj(); }

export function musiqueActive() { return getSettings().musique; }
export function basculerMusique() {
  const s = getSettings(); saveSettings({ ...s, musique: !s.musique }); maj();
  listeners.forEach((l) => l());
}
export function onMusique(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }

/** Ovation (bonne réponse) ou son d'échec moqueur (mauvaise réponse). */
export function foule(ok: boolean, long = false) {
  if (typeof window === "undefined" || !getSettings().sons) return;
  const src = ok ? (long ? cheerLong : cheerShort) : fail;
  const a = new Audio(src.url); a.volume = 0.8; a.play().catch(() => {});
}
