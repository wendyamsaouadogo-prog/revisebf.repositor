import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/db";
import { ecrireCache, lireCache } from "@/lib/cache";
import { msg } from "@/lib/admin";
import { useAuRetour } from "@/lib/rafraichir";

export type Plan = "mensuel" | "annuel";
export type StatutAbo = "en_attente" | "actif" | "refuse" | "annule";
export type Abonnement = {
  id: string; user_id: string; plan: Plan; statut: StatutAbo; reference: string | null; montant: number | null;
  debut: string | null; fin: string | null; source: string; created_at: string;
};
export type Tarifs = { obligatoire: boolean; prixMensuel: number; prixAnnuel: number; iaLimite: number };

/** Aucun prix n'est écrit dans le code : seul l'espace équipe les fixe. 0 = prix pas encore défini. */
export const TARIFS_PAR_DEFAUT: Tarifs = { obligatoire: true, prixMensuel: 0, prixAnnuel: 0, iaLimite: 30 };
export const CLES_TARIFS = ["abo_obligatoire", "abo_prix_mensuel", "abo_prix_annuel", "ia_limite_jour"] as const;

export const formaterFCFA = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;
export const nomPlan = (p: string) => (p === "annuel" ? "Annuel" : "Mensuel");
/** Durée d'un abonnement : 30 jours (mensuel) ou 365 jours (annuel). */
export const dureeJours = (p: Plan) => (p === "annuel" ? 365 : 30);

const nombre = (v: string | undefined, defaut: number) => { const n = Number(v); return v !== undefined && v !== "" && Number.isFinite(n) && n >= 0 ? Math.round(n) : defaut; };

/** Prix et réglages (table app_textes, lisible par tous). */
export async function lireTarifs(): Promise<Tarifs> {
  const { data, error } = await db.from("app_textes").select("cle, valeur").in("cle", [...CLES_TARIFS]);
  if (error) throw error;
  const m: Record<string, string> = {};
  for (const l of (data ?? []) as { cle: string; valeur: string }[]) m[l.cle] = l.valeur;
  return {
    obligatoire: (m["abo_obligatoire"] ?? "1") === "1",
    prixMensuel: nombre(m["abo_prix_mensuel"], TARIFS_PAR_DEFAUT.prixMensuel),
    prixAnnuel: nombre(m["abo_prix_annuel"], TARIFS_PAR_DEFAUT.prixAnnuel),
    iaLimite: Math.max(1, nombre(m["ia_limite_jour"], TARIFS_PAR_DEFAUT.iaLimite)),
  };
}

export type EtatAcces = {
  chargement: boolean; erreur: string;
  acces: boolean;                 // peut lire les sujets payants et utiliser l'IA
  actif: Abonnement | null;       // abonnement en cours
  tarifs: Tarifs;
  recharger: () => Promise<void>;
};

/** Qui a accès ? La réponse vient de la base (fonction acces_sujets), jamais du navigateur. */
export function useAcces(userId: string | undefined): EtatAcces {
  const [etat, setEtat] = useState<Omit<EtatAcces, "recharger">>({ chargement: true, erreur: "", acces: false, actif: null, tarifs: TARIFS_PAR_DEFAUT });
  const recharger = useCallback(async () => {
    if (!userId) { setEtat((e) => ({ ...e, chargement: false })); return; }
    // Dernier état connu affiché tout de suite (les fichiers restent protégés par la base).
    const garde = lireCache<Omit<EtatAcces, "recharger">>(`acces:${userId}`);
    if (garde) setEtat((e) => (e.chargement ? { ...garde, erreur: "" } : e));
    try {
      const [tarifs, acces, abos] = await Promise.all([
        lireTarifs(),
        db.rpc("acces_sujets", { _user_id: userId }),
        db.from("abonnements").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
      ]);
      if (acces.error) throw acces.error;
      if (abos.error) throw abos.error;
      const liste = (abos.data ?? []) as Abonnement[];
      const maintenant = Date.now();
      const actif = liste.find((a) => a.statut === "actif" && a.fin && new Date(a.fin).getTime() > maintenant) ?? null;
      const neuf = { chargement: false, erreur: "", acces: acces.data === true, actif, tarifs };
      ecrireCache(`acces:${userId}`, neuf);
      setEtat(neuf);
    } catch (e) { setEtat((x) => ({ ...x, chargement: false, erreur: msg(e) })); }
  }, [userId]);
  useEffect(() => { void recharger(); }, [recharger]);
  useAuRetour(recharger);
  return { ...etat, recharger };
}

/** Prix et réglages en lecture seule pour la page d'accueil (visible sans compte). Renvoie null tant que ce n'est pas chargé. */
export function useTarifs(): Tarifs | null {
  const [t, setT] = useState<Tarifs | null>(null);
  const relire = useCallback(() => {
    lireTarifs().then((x) => { ecrireCache("tarifs", x); setT(x); }).catch(() => {});
  }, []);
  useEffect(() => {
    const garde = lireCache<Tarifs>("tarifs"); if (garde) setT(garde);
    relire();
  }, [relire]);
  useAuRetour(relire);
  return t;
}
