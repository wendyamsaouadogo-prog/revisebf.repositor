import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { validerDemandeIA } from "@/lib/ia-validation";

// Client Supabase « souple » : les nouvelles tables ne sont pas dans les types générés.
type Souple = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  from: (t: string) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rpc: (f: string, a?: object) => Promise<{ data: any; error: { message: string } | null }>;
};

async function limiteParJour(sb: Souple): Promise<number> {
  const { data } = await sb.from("app_textes").select("valeur").eq("cle", "ia_limite_jour").maybeSingle();
  const n = Number((data as { valeur?: string } | null)?.valeur);
  return Number.isFinite(n) && n >= 1 ? Math.round(n) : 30;
}

/** Pose une question à l'IA (réservé aux abonnés, avec une limite par jour). */
export const demanderAideIA = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => validerDemandeIA(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as Souple;
    const { data: acces } = await sb.rpc("acces_sujets", { _user_id: context.userId });
    if (acces !== true) throw new Error("L'Espace IA est réservé aux abonnés.");

    const { appelerGemini, lireConfigGemini } = await import("@/lib/gemini.server");
    const cfg = lireConfigGemini();
    if (!cfg) throw new Error("L'Espace IA n'est pas encore activé : la clé GEMINI_API_KEY n'a pas été ajoutée sur le serveur.");

    const limite = await limiteParJour(sb);
    const { data: restant, error } = await sb.rpc("ia_consommer", { _limite: limite });
    if (error) throw new Error(error.message);
    if (typeof restant !== "number" || restant < 0) throw new Error(`Tu as atteint la limite de ${limite} questions pour aujourd'hui. Reviens demain !`);

    try {
      const texte = await appelerGemini(cfg, data);
      return { texte, restant };
    } catch (e) {
      await sb.rpc("ia_rembourser").then(() => {}, () => {});
      throw e;
    }
  });

/** Réservé à l'administrateur : la clé Gemini est-elle présente sur le serveur ? (la clé n'est jamais renvoyée) */
export const etatEspaceIA = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase as unknown as Souple;
    const { data: admin } = await sb.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (admin !== true) throw new Error("Réservé aux administrateurs");
    const { lireConfigGemini } = await import("@/lib/gemini.server");
    const cfg = lireConfigGemini();
    return { configure: !!cfg, modele: cfg?.modele ?? null };
  });
