import { supabase } from "@/integrations/supabase/client";
import { db } from "@/lib/db";
import type { Resultat } from "@/lib/progress";

const FILE = "revisebf-a-synchroniser";

export function ajouterASynchroniser(r: Resultat) {
  const l = lire(); l.push(r); localStorage.setItem(FILE, JSON.stringify(l.slice(-500)));
  void synchroniser();
}
function lire(): Resultat[] { try { return JSON.parse(localStorage.getItem(FILE) || "[]"); } catch { return []; } }

let occupe = false;
/** Envoie les résultats joués hors ligne dès que la connexion revient. */
export async function synchroniser() {
  if (occupe || typeof window === "undefined" || !navigator.onLine) return;
  const l = lire(); if (!l.length) return;
  occupe = true;
  try {
    const { data } = await supabase.auth.getSession();
    const uid = data.session?.user.id; if (!uid) return;
    const rows = l.map((r) => ({
      user_id: uid, classe: r.classe, matiere: r.matiere, score: r.score, total: r.total,
      mode: r.mode, temps_ms: r.tempsMs ?? null, joue_le: new Date(r.date).toISOString(),
    }));
    const { error } = await db.from("resultats").upsert(rows, { onConflict: "user_id,joue_le", ignoreDuplicates: true });
    if (!error) localStorage.removeItem(FILE);
  } finally { occupe = false; }
}
