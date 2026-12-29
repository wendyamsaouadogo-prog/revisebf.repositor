import { createHmac, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BASE = "https://api.wariguai.com/api/v1";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const admin = () => supabaseAdmin as any;

export function cle(): string {
  const k = process.env["WARIGUAI_SECRET_KEY"] ?? "";
  if (!/^sk_(test|live)_/.test(k)) throw new Error("Le paiement en ligne n'est pas encore disponible.");
  return k;
}

export async function wariguai(path: string, body?: object, idem?: string) {
  const res = await fetch(BASE + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${cle()}`, Accept: "application/json",
      ...(body ? { "Content-Type": "application/json", "Idempotency-Key": idem ?? crypto.randomUUID() } : {}),
    },
    body: body ? JSON.stringify(body) : null,
    signal: AbortSignal.timeout(20000),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    console.error("Wariguai", res.status, JSON.stringify(json));
    throw new Error("Le service de paiement ne répond pas correctement. Réessaie dans un instant.");
  }
  return json;
}

/** Revérifie auprès de Wariguai avant d'activer : on ne croit ni le navigateur ni le contenu du webhook. */
export async function confirmer(id: string): Promise<string> {
  const { data: p } = await admin().from("paiements_wariguai").select("*").eq("id", id).maybeSingle();
  if (!p) return "inconnu";
  if (p.statut === "paye" || !p.wariguai_id) return p.statut;
  const w = await wariguai(`/payments/${encodeURIComponent(p.wariguai_id)}`);
  if (w.status === "succeeded" && (w.amount == null || Number(w.amount) === p.montant)) {
    const { error } = await admin().rpc("activer_paiement_wariguai", { _id: id });
    if (error) throw new Error(error.message);
    return "paye";
  }
  if (["failed", "canceled", "cancelled", "expired"].includes(w.status)) {
    await admin().from("paiements_wariguai").update({ statut: "echoue" }).eq("id", id).eq("statut", "en_attente");
    return "echoue";
  }
  return "en_attente";
}

export async function recevoirWebhook(request: Request): Promise<Response> {
  const secret = process.env["WARIGUAI_WEBHOOK_SECRET"];
  if (!secret) return new Response("non configuré", { status: 503 });
  const raw = await request.text();
  const h: Record<string, string> = Object.fromEntries(
    (request.headers.get("wariguai-signature") ?? "").split(",").map((x) => x.trim().split("=")),
  );
  const attendu = createHmac("sha256", secret).update(`${h["t"]}.${raw}`).digest("hex");
  const a = Buffer.from(attendu), b = Buffer.from(h["v1"] ?? "");
  if (Math.abs(Date.now() / 1000 - Number(h["t"])) > 300 || a.length !== b.length || !timingSafeEqual(a, b) || !h["t"])
    return new Response("signature invalide", { status: 400 });
  try {
    const evt = JSON.parse(raw);
    const o = evt.data?.object ?? evt.data ?? evt.payment ?? {};
    let id: string | undefined = o.reference;
    if (!id && o.id) id = (await admin().from("paiements_wariguai").select("id").eq("wariguai_id", o.id).maybeSingle()).data?.id;
    if (id) await confirmer(id);
    else console.warn("Webhook Wariguai sans paiement reconnu", evt.type);
    return new Response("ok");
  } catch (e) {
    console.error(e);
    return new Response("erreur", { status: 500 });
  }
}
