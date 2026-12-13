import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Renvoie la liste des vidéos d'une playlist YouTube (pour l'affichage dans les cours). */
export const lireVideosPlaylist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => {
    const id = typeof d === "object" && d !== null ? (d as { id?: unknown }).id : null;
    if (typeof id !== "string" || !/^[\w-]{10,60}$/.test(id)) throw new Error("Identifiant de playlist invalide.");
    return { id };
  })
  .handler(async ({ data }) => {
    const { lirePlaylist } = await import("@/lib/playlist.server");
    return lirePlaylist(data.id);
  });
