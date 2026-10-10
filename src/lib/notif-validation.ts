// Règles communes (formulaire admin + serveur) pour une annonce.
export const CIBLES = ["tous", "inscrits", "visiteurs", "moi"] as const;
export type Cible = (typeof CIBLES)[number];
export type Annonce = { titre: string; message: string; lien: string; cible: Cible };
export const MAX_TITRE = 60;
export const MAX_MESSAGE = 180;

/** Un lien d'annonce est toujours une page de l'application (« /cours »), jamais un site extérieur. */
export function lienValide(lien: string): boolean {
  return /^\/[A-Za-z0-9\-_/.?=&%]*$/.test(lien) && !lien.startsWith("//") && lien.length <= 200;
}

export function validerAnnonce(d: unknown): Annonce {
  const o = (d ?? {}) as Record<string, unknown>;
  const titre = typeof o["titre"] === "string" ? o["titre"].trim() : "";
  const message = typeof o["message"] === "string" ? o["message"].trim() : "";
  const lien = typeof o["lien"] === "string" && o["lien"] ? o["lien"].trim() : "/";
  const cible = o["cible"];
  if (!titre) throw new Error("Écris un titre.");
  if (titre.length > MAX_TITRE) throw new Error(`Titre trop long (${MAX_TITRE} caractères maximum).`);
  if (!message) throw new Error("Écris un message.");
  if (message.length > MAX_MESSAGE) throw new Error(`Message trop long (${MAX_MESSAGE} caractères maximum).`);
  if (!lienValide(lien)) throw new Error("Lien invalide : il doit commencer par / (page de l'application).");
  if (typeof cible !== "string" || !(CIBLES as readonly string[]).includes(cible)) throw new Error("Destinataires invalides.");
  return { titre, message, lien, cible: cible as Cible };
}
