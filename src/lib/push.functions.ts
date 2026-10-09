import { createServerFn } from "@tanstack/react-start";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/firebase_messaging";

export const envoyerNotification = createServerFn({ method: "POST" })
  .inputValidator((d: { token: string; title: string; body: string }) => {
    if (typeof d?.token !== "string" || d.token.length < 20 || d.token.length > 4096) throw new Error("Jeton invalide");
    return { token: d.token, title: String(d.title).slice(0, 100), body: String(d.body).slice(0, 300) };
  })
  .handler(async ({ data }) => {
    const key = process.env['LOVABLE_API_KEY'];
    const conn = process.env['FIREBASE_MESSAGING_API_KEY'];
    if (!key || !conn) throw new Error("Notifications non configurées sur le serveur");
    const res = await fetch(`${GATEWAY_URL}/v1/projects/_/messages:send`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "X-Connection-Api-Key": conn, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          token: data.token,
          notification: { title: data.title, body: data.body },
          android: { priority: "high", notification: { sound: "default" } },
          webpush: { notification: { icon: "/icon-192.png", badge: "/icon-192.png", silent: false, vibrate: [200, 100, 200] } },
        },
      }),
    });
    if (!res.ok) throw new Error(`Envoi échoué [${res.status}]: ${await res.text()}`);
    return { ok: true };
  });
