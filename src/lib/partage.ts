import { useEffect, useState } from "react";
import { db } from "@/lib/db";

/** Nombre de partages exigés avant de lire un cours. */
export const PARTAGES_REQUIS = 5;
const CLE = "revisebf-partages";
const evts = new Set<(n: number) => void>();

export function lirePartages(): number {
  if (typeof window === "undefined") return 0;
  return Number(localStorage.getItem(CLE) ?? 0) || 0;
}

/** Compte un partage (localement + sur le compte si connecté). */
export async function compterPartage(userId?: string) {
  const n = lirePartages() + 1;
  localStorage.setItem(CLE, String(n));
  evts.forEach((f) => f(n));
  if (userId) await db.from("profiles").update({ partages: n }).eq("id", userId).then(() => {}, () => {});
}

export function usePartages(userId?: string) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(lirePartages());
    evts.add(setN);
    if (userId) {
      db.from("profiles").select("partages").eq("id", userId).maybeSingle().then(({ data }) => {
        const distant = Number((data as { partages?: number } | null)?.partages ?? 0);
        if (distant > lirePartages()) { localStorage.setItem(CLE, String(distant)); setN(distant); }
      }, () => {});
    }
    return () => { evts.delete(setN); };
  }, [userId]);
  return n;
}

/** Enregistre qu'un élève a lu une leçon (une seule fois par élève). */
export async function marquerVue(leconId: string, userId: string) {
  await db.from("cours_vues").upsert({ lecon_id: leconId, user_id: userId }, { onConflict: "lecon_id,user_id", ignoreDuplicates: true }).then(() => {}, () => {});
}
