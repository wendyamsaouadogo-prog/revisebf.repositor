import { createServerFn } from "@tanstack/react-start";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/firebase_messaging";

function b64url(buf: ArrayBuffer | Uint8Array | string) {
  const bytes = typeof buf === "string" ? new TextEncoder().encode(buf) : new Uint8Array(buf);
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Jeton Google à partir du compte de service Firebase (utilisé sur Vercel). */
async function googleToken(sa: { client_email: string; private_key: string }) {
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
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${b64url(sig)}` }),
  });
  if (!res.ok) throw new Error(`Connexion Google échouée [${res.status}]: ${await res.text()}`);
  return (await res.json()).access_token as string;
}

export const envoyerNotification = createServerFn({ method: "POST" })
  .inputValidator((d: { token: string; title: string; body: string }) => {
    if (typeof d?.token !== "string" || d.token.length < 20 || d.token.length > 4096) throw new Error("Jeton invalide");
    return { token: d.token, title: String(d.title).slice(0, 100), body: String(d.body).slice(0, 300) };
  })
  .handler(async ({ data }) => {
    const message = {
      token: data.token,
      notification: { title: data.title, body: data.body },
      android: { priority: "high", notification: { sound: "default" } },
      webpush: { notification: { icon: "/icon-192.png", badge: "/icon-192.png", silent: false, vibrate: [200, 100, 200] } },
    };
    const saJson = process.env["FIREBASE_SERVICE_ACCOUNT"];
    let res: Response;
    if (saJson) {
      // Vercel : envoi direct à Firebase avec le compte de service.
      const sa = JSON.parse(saJson);
      const token = await googleToken(sa);
      res = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
    } else {
      const key = process.env["LOVABLE_API_KEY"];
      const conn = process.env["FIREBASE_MESSAGING_API_KEY"];
      if (!key || !conn) throw new Error("Notifications non configurées sur le serveur (FIREBASE_SERVICE_ACCOUNT manquant)");
      res = await fetch(`${GATEWAY_URL}/v1/projects/_/messages:send`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "X-Connection-Api-Key": conn, "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
    }
    if (!res.ok) throw new Error(`Envoi échoué [${res.status}]: ${await res.text()}`);
    return { ok: true };
  });
