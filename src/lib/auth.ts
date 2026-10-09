import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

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

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [pret, setPret] = useState(false);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { setUser(s?.user ?? null); setPret(true); });
    supabase.auth.getUser().then(({ data }) => { setUser(data.user); setPret(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  return { user, pret };
}
