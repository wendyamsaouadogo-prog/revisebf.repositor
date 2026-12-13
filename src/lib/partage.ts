import { db } from "@/lib/db";

/** Enregistre qu'un élève a lu une leçon (une seule fois par élève). */
export async function marquerVue(leconId: string, userId: string) {
  await db.from("cours_vues").upsert({ lecon_id: leconId, user_id: userId }, { onConflict: "lecon_id,user_id", ignoreDuplicates: true }).then(() => {}, () => {});
}
