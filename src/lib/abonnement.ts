import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";

export type Plan = "mensuel" | "annuel";
export type StatutAbo = "en_attente" | "actif" | "refuse" | "annule";
export type Abonnement = {
  id: string; user_id: string; plan: Plan; statut: StatutAbo; reference: string | null; montant: number | null;
  debut: string | null; fin: string | null; source: string; created_at: string;
};
export type Tarifs = {
  obligatoire: boolean; prixMensuel: number; prixAnnuel: number; instructions: string; iaLimite: number;
  orangeNumero: string; moovNumero: string; titulaire: string;   // numéros Mobile Money affichés à l'élève
};

export const TARIFS_PAR_DEFAUT: Tarifs = {
  obligatoire: true, prixMensuel: 1000, prixAnnuel: 10000, iaLimite: 30,
  orangeNumero: "57 47 67 24", moovNumero: "", titulaire: "",
  instructions: "Envoie le montant exact au numéro indiqué, puis entre ci-dessous la référence (ou l'identifiant) de la transaction reçue par SMS. Ton abonnement est activé après vérification.",
};
export const CLES_TARIFS = ["abo_obligatoire", "abo_prix_mensuel", "abo_prix_annuel", "abo_instructions", "ia_limite_jour", "abo_orange_numero", "abo_moov_numero", "abo_titulaire"] as const;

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
    instructions: (m["abo_instructions"] ?? "").trim() || TARIFS_PAR_DEFAUT.instructions,
    iaLimite: Math.max(1, nombre(m["ia_limite_jour"], TARIFS_PAR_DEFAUT.iaLimite)),
    // Un numéro vide enregistré par l'équipe ReviseBF reste vide ; sans enregistrement, on prend la valeur par défaut.
    orangeNumero: m["abo_orange_numero"] !== undefined ? m["abo_orange_numero"].trim() : TARIFS_PAR_DEFAUT.orangeNumero,
    moovNumero: m["abo_moov_numero"] !== undefined ? m["abo_moov_numero"].trim() : TARIFS_PAR_DEFAUT.moovNumero,
    titulaire: (m["abo_titulaire"] ?? "").trim(),
  };
}

export type EtatAcces = {
  chargement: boolean; erreur: string;
  acces: boolean;                 // peut lire les sujets payants et utiliser l'IA
  actif: Abonnement | null;       // abonnement en cours
  enAttente: Abonnement | null;   // demande envoyée, pas encore vérifiée
  tarifs: Tarifs;
  recharger: () => Promise<void>;
};

/** Qui a accès ? La réponse vient de la base (fonction acces_sujets), jamais du navigateur. */
export function useAcces(userId: string | undefined): EtatAcces {
  const [etat, setEtat] = useState<Omit<EtatAcces, "recharger">>({ chargement: true, erreur: "", acces: false, actif: null, enAttente: null, tarifs: TARIFS_PAR_DEFAUT });
  const recharger = useCallback(async () => {
    if (!userId) { setEtat((e) => ({ ...e, chargement: false })); return; }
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
      const enAttente = liste.find((a) => a.statut === "en_attente") ?? null;
      setEtat({ chargement: false, erreur: "", acces: acces.data === true, actif, enAttente, tarifs });
    } catch (e) { setEtat((x) => ({ ...x, chargement: false, erreur: msg(e) })); }
  }, [userId]);
  useEffect(() => { void recharger(); }, [recharger]);
  return { ...etat, recharger };
}

/**
 * Point d'entrée du paiement.
 * Aujourd'hui : l'élève envoie l'argent par Mobile Money et entre sa référence ; l'équipe ReviseBF vérifie et active (espace équipe → Sujets → Abonnés).
 * Plus tard : brancher ici le paiement automatique (Orange Money, Moov Money, CinetPay…) en appelant ton serveur,
 * qui écrira lui-même dans la table « abonnements » avec statut « actif » et la date de fin.
 */
export async function demanderAbonnement(userId: string, plan: Plan, montant: number, reference: string): Promise<void> {
  const ref = reference.trim();
  if (ref.length < 4) throw new Error("Entre la référence de ta transaction (au moins 4 caractères).");
  const { error } = await db.from("abonnements").insert({ user_id: userId, plan, statut: "en_attente", reference: ref.slice(0, 80), montant });
  if (error) {
    if (/abonnements_une_attente|duplicate key/i.test(error.message)) throw new Error("Tu as déjà une demande en cours de vérification.");
    throw error;
  }
}
