import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { viderCache } from "@/lib/cache";
import { viderApercus } from "@/lib/apercus";
import { viderFichiers } from "@/lib/fichiers";

/** Un numéro de téléphone devient un identifiant interne (pas de SMS). */
export function identifiantVersEmail(id: string) {
  const v = id.trim().toLowerCase();
  if (v.includes("@")) return v;
  const digits = v.replace(/\D/g, "");
  return digits ? `${digits}@tel.revisebf.app` : "";
}

export function nomAffiche(u: User | null) {
  if (!u) return "";
  return (u.user_metadata?.["nom"] as string) || u.email?.split("@")[0] || "Élève";
}

// Un seul état de connexion pour toute l'application, lu depuis le téléphone (sans attendre le réseau).
type Etat = { user: User | null; pret: boolean };
const DEPART: Etat = { user: null, pret: false };
let etat: Etat = DEPART;
let branche = false;
const abonnes = new Set<() => void>();

function abonner(maj: () => void) {
  abonnes.add(maj);
  if (!branche) {
    branche = true;
    supabase.auth.onAuthStateChange((evenement, s) => {
      if (evenement === "SIGNED_OUT") { viderCache(); void viderApercus(); void viderFichiers(); }
      etat = { user: s?.user ?? null, pret: true };
      abonnes.forEach((f) => f());
    });
  }
  return () => { abonnes.delete(maj); };
}

export function useUser() {
  return useSyncExternalStore(abonner, () => etat, () => DEPART);
}
