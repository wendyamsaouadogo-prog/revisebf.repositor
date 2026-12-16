/** Transforme n'importe quelle erreur en message clair : aucun détail technique n'est montré à l'utilisateur. */
export const MESSAGE_GENERAL = "Une erreur est survenue. Réessaie dans un instant ; si le problème continue, contacte l'équipe ReviseBF.";

const CAS: [RegExp, string][] = [
  [/failed to fetch|networkerror|network request|load failed|fetch failed|timeout|timed out|aborted/i, "Connexion internet faible ou coupée. Vérifie ton réseau puis réessaie."],
  [/jwt|session.*(expired|missing)|refresh token|unauthorized|not authenticated/i, "Ta session a expiré. Reconnecte-toi puis réessaie."],
  [/row-level security|permission denied|not allowed/i, "Cette action n'est pas autorisée avec ton compte."],
  [/duplicate key|already exists/i, "Cet élément existe déjà."],
  [/foreign key/i, "Cet élément est lié à d'autres données : action impossible."],
  [/payload too large|maximum allowed size|exceeded the maximum/i, "Ce fichier est trop lourd. Choisis un fichier plus léger."],
  [/mime type/i, "Ce type de fichier n'est pas accepté."],
  [/different from the old/i, "Le nouveau mot de passe doit être différent de l'ancien."],
  [/password should|weak password/i, "Mot de passe trop faible : choisis-en un plus long."],
  [/rate limit|too many requests|for security purposes/i, "Trop de tentatives. Patiente un peu avant de réessayer."],
  [/expired|invalid.*(link|token|otp)/i, "Ce lien n'est plus valable. Demandes-en un nouveau."],
];

export function messageClair(e: unknown): string {
  const brut = typeof e === "string" ? e : e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : "";
  const cas = CAS.find(([motif]) => motif.test(brut));
  if (cas) return cas[1];
  const technique = /supabase|\bsql\b|gemini|firebase|vercel|postgres|lovable|\bapi\b|relation |column |schema|bucket|violates|\{|\[\d{3}\]/i.test(brut) || /[A-Za-z]+_[A-Za-z_]+/.test(brut);
  const francais = /[éèêàçù]|\b(tu|ton|ta|une|le|la|les|pas|du|des)\b/i.test(brut);
  if (brut && francais && !technique) return brut;
  if (brut) console.warn("Détail de l'erreur :", brut);
  return MESSAGE_GENERAL;
}
