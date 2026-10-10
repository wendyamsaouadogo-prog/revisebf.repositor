// Envoi des notifications via Firebase Cloud Messaging (HTTP v1). Fichier réservé au serveur.
export type CompteService = { client_email: string; private_key: string; project_id: string };
export type Charge = { titre: string; message: string; url: string };
export type Bilan = { envoyes: number; echecs: number; invalides: string[]; restants: number; premiereErreur: string | null };

/** Lit la variable FIREBASE_SERVICE_ACCOUNT (le fichier JSON de la clé de service, collé tel quel). */
export function lireCompteService(brut = process.env["FIREBASE_SERVICE_ACCOUNT"]): CompteService | null {
  if (!brut) return null;
  let sa: Partial<CompteService>;
  try { sa = JSON.parse(brut); } catch { throw new Error("FIREBASE_SERVICE_ACCOUNT n'est pas un JSON valide : colle le contenu complet du fichier de clé."); }
  if (!sa.client_email || !sa.private_key || !sa.project_id) throw new Error("FIREBASE_SERVICE_ACCOUNT est incomplet (client_email, private_key et project_id sont nécessaires).");
  return { client_email: sa.client_email, private_key: sa.private_key, project_id: sa.project_id };
}

function b64url(buf: ArrayBuffer | Uint8Array | string) {
  const bytes = typeof buf === "string" ? new TextEncoder().encode(buf) : new Uint8Array(buf);
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Jeton d'accès Google (valable 1 h) obtenu avec la clé de service. */
export async function jetonGoogle(sa: CompteService, fetchImpl: typeof fetch = fetch): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email, scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  }));
  const pem = sa.private_key.replace(/\\n/g, "\n").replace(/-----[^-]+-----/g, "").replace(/\s/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${head}.${claim}`));
  const res = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${b64url(sig)}` }),
  });
  if (!res.ok) throw new Error(`Connexion à Google refusée [${res.status}] : ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).access_token as string;
}

/** Message « données seulement » : c'est notre service worker qui l'affiche (titre, texte, page à ouvrir). */
export function construireMessage(token: string, c: Charge) {
  return {
    token,
    data: { title: c.titre, body: c.message, url: c.url },
    android: { priority: "high" },
    webpush: { headers: { Urgency: "high", TTL: "86400" } },
  };
}

/** Que faire d'une réponse d'erreur de Firebase ? */
export function classerErreur(statut: number, corps: string): "jeton-mort" | "acces" | "autre" {
  if (statut === 401 || statut === 403) return "acces";
  if (statut === 404 || /UNREGISTERED|NOT_FOUND/.test(corps)) return "jeton-mort";
  if (statut === 400 && /registration token|INVALID_ARGUMENT/i.test(corps) && /token/i.test(corps)) return "jeton-mort";
  return "autre";
}

export async function envoyerAJetons(
  sa: CompteService, jetons: string[], charge: Charge,
  opts: { budgetMs?: number; concurrence?: number; fetchImpl?: typeof fetch; jetonAcces?: string; maintenant?: () => number } = {},
): Promise<Bilan> {
  const f = opts.fetchImpl ?? fetch;
  const maintenant = opts.maintenant ?? Date.now;
  const budget = opts.budgetMs ?? 8000;
  const lot = opts.concurrence ?? 20;
  const debut = maintenant();
  const acces = opts.jetonAcces ?? (await jetonGoogle(sa, f));
  const bilan: Bilan = { envoyes: 0, echecs: 0, invalides: [], restants: 0, premiereErreur: null };
  const url = `https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`;

  for (let i = 0; i < jetons.length; i += lot) {
    if (maintenant() - debut > budget) { bilan.restants = jetons.length - i; break; }
    const groupe = jetons.slice(i, i + lot);
    let accesRefuse = false;
    await Promise.all(groupe.map(async (t) => {
      try {
        const res = await f(url, {
          method: "POST",
          headers: { Authorization: `Bearer ${acces}`, "Content-Type": "application/json" },
          body: JSON.stringify({ message: construireMessage(t, charge) }),
        });
        if (res.ok) { bilan.envoyes++; return; }
        const corps = await res.text();
        bilan.echecs++;
        const genre = classerErreur(res.status, corps);
        if (genre === "jeton-mort") bilan.invalides.push(t);
        if (genre === "acces") accesRefuse = true;
        if (!bilan.premiereErreur) bilan.premiereErreur = `[${res.status}] ${corps.slice(0, 300)}`;
      } catch (e) {
        bilan.echecs++;
        if (!bilan.premiereErreur) bilan.premiereErreur = e instanceof Error ? e.message : String(e);
      }
    }));
    if (accesRefuse) { bilan.restants = Math.max(0, jetons.length - i - groupe.length); break; } // inutile d'insister
  }
  return bilan;
}
