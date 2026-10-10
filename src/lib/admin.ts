import { db } from "@/lib/db";
import type { Classe } from "@/data/curriculum";
import { preparerImport, type Ligne, type PlanImport } from "@/lib/admin-import";

export { slugifier, slugUnique } from "@/lib/admin-import";

/** Texte lisible pour une erreur (les erreurs Supabase ne sont pas des « Error » classiques). */
export function msg(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  return String(e);
}

/** Demande à la base (pas au navigateur) si cette personne est administrateur. */
export async function verifierAdmin(userId: string): Promise<boolean> {
  const { data, error } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) { console.warn("Vérification admin impossible :", error.message); return false; }
  return data === true;
}

/** Nombre de lignes d'une table (avec un filtre facultatif). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function compter(table: string, filtre?: (q: any) => any): Promise<number> {
  let q = db.from(table).select("*", { count: "exact", head: true });
  if (filtre) q = filtre(q);
  const { count, error } = await q;
  if (error) throw error;
  return count ?? 0;
}

/** Copie tout le contenu intégré à l'application dans la base (une seule fois, base vide). */
export async function importerContenu(classes: Classe[], progression: (fait: number, total: number) => void): Promise<PlanImport> {
  if ((await compter("matieres")) > 0) throw new Error("La base contient déjà du contenu. Vide-la d'abord pour réimporter.");
  const plan = preparerImport(classes);
  const total = plan.matieres.length + plan.lecons.length + plan.questions.length;
  let fait = 0;
  const envoyer = async (table: string, lignes: Ligne[]) => {
    for (let i = 0; i < lignes.length; i += 400) {
      const lot = lignes.slice(i, i + 400);
      const { error } = await db.from(table).insert(lot);
      if (error) throw new Error(`${table} : ${error.message}`);
      fait += lot.length; progression(fait, total);
    }
  };
  await envoyer("matieres", plan.matieres);
  await envoyer("lecons", plan.lecons);
  await envoyer("questions", plan.questions);
  return plan;
}

/** Supprime toutes les matières (leçons et questions partent avec). */
export async function viderContenu() {
  const { error } = await db.from("matieres").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  if (error) throw error;
}
