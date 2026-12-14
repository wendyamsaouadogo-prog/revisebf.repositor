import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { validerAnnonce } from "@/lib/notif-validation";

// Client Supabase « souple » : les nouvelles tables ne sont pas dans les types générés.
type Souple = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  from: (t: string) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rpc: (f: string, a?: object) => Promise<{ data: any; error: { message: string } | null }>;
};

/** Notification de test envoyée à SON propre téléphone (texte fixe : impossible de s'en servir pour spammer). */
export const envoyerNotification = createServerFn({ method: "POST" })
  .inputValidator((d: { token: string }) => {
    if (typeof d?.token !== "string" || d.token.length < 20 || d.token.length > 4096) throw new Error("Jeton invalide");
    return { token: d.token };
  })
  .handler(async ({ data }) => {
    const { lireCompteService, envoyerAJetons } = await import("@/lib/fcm.server");
    const sa = lireCompteService();
    if (!sa) throw new Error("Le serveur n'est pas encore configuré pour les notifications (variable FIREBASE_SERVICE_ACCOUNT manquante sur Vercel).");
    const b = await envoyerAJetons(sa, [data.token], { titre: "RéviseBF", message: "Les notifications fonctionnent 🎉", url: "/" });
    if (b.envoyes < 1) throw new Error(`Envoi échoué ${b.premiereErreur ?? ""}`.trim());
    return { ok: true };
  });

/** Contrôle réservé à l'administrateur : le serveur est-il prêt à envoyer ? (aucun secret n'est renvoyé) */
export const etatNotificationsServeur = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase as unknown as Souple;
    const { data: admin } = await sb.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (admin !== true) throw new Error("Réservé à l'équipe ReviseBF");
    const { lireCompteService } = await import("@/lib/fcm.server");
    try {
      const sa = lireCompteService();
      return { configure: !!sa, projet: sa?.project_id ?? null, probleme: null as string | null };
    } catch (e) {
      return { configure: false, projet: null, probleme: e instanceof Error ? e.message : String(e) };
    }
  });

/** Envoie une annonce aux téléphones choisis. Réservé à l'équipe ReviseBF (vérifié ici ET par les règles de la base). */
export const diffuserNotification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => validerAnnonce(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as Souple;
    const { data: admin } = await sb.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (admin !== true) throw new Error("Réservé à l'équipe ReviseBF");

    const { lireCompteService, envoyerAJetons } = await import("@/lib/fcm.server");
    const sa = lireCompteService();
    if (!sa) throw new Error("Le serveur n'est pas configuré : ajoute la variable FIREBASE_SERVICE_ACCOUNT sur Vercel puis redéploie.");

    let q = sb.from("push_tokens").select("token").eq("actif", true).limit(3000);
    if (data.cible === "inscrits") q = q.not("user_id", "is", null);
    else if (data.cible === "visiteurs") q = q.is("user_id", null);
    else if (data.cible === "moi") q = q.eq("user_id", context.userId);
    const { data: lignes, error } = await q;
    if (error) throw new Error(error.message);
    const jetons = [...new Set(((lignes ?? []) as { token: string }[]).map((l) => l.token))];
    if (jetons.length === 0) {
      throw new Error(data.cible === "moi"
        ? "Aucun jeton pour ton compte : active d'abord les notifications dans les paramètres de l'application, sur ce téléphone, en étant connecté."
        : "Aucun téléphone n'a encore activé les notifications pour cette cible.");
    }

    const bilan = await envoyerAJetons(sa, jetons, { titre: data.titre, message: data.message, url: data.lien });

    if (bilan.invalides.length) await sb.from("push_tokens").delete().in("token", bilan.invalides);
    if (data.cible !== "moi") {
      await sb.from("notifications_log").insert({
        titre: data.titre, message: data.message, lien: data.lien, cible: data.cible, envoyes: bilan.envoyes, auteur: context.userId,
      });
    }
    return { total: jetons.length, envoyes: bilan.envoyes, echecs: bilan.echecs, supprimes: bilan.invalides.length, restants: bilan.restants, erreur: bilan.premiereErreur };
  });
