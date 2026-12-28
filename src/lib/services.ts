import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/db";
import { ecrireCache, lireCache } from "@/lib/cache";
import { msg } from "@/lib/admin";
import { supabase } from "@/integrations/supabase/client";
import { BUCKET_PAIEMENTS, envoyerCapture, lireTarifs, type Abonnement, type Plan, type Tarifs } from "@/lib/abonnement";
import { reduirePhoto } from "@/lib/cours";

/* ---------- types de services ---------- */
export type TypeService = "tuteur" | "librairie" | "cours_appui";
export const TYPES_SERVICE: { id: TypeService; nom: string; pluriel: string; emoji: string }[] = [
  { id: "tuteur", nom: "Professeur à domicile", pluriel: "Professeurs à domicile", emoji: "👩🏽‍🏫" },
  { id: "librairie", nom: "Librairie", pluriel: "Librairies", emoji: "📚" },
  { id: "cours_appui", nom: "Lieu de cours d'appui", pluriel: "Cours d'appui", emoji: "🏫" },
];
export const nomTypeService = (t: string) => TYPES_SERVICE.find((x) => x.id === t)?.nom ?? t;
export const emojiTypeService = (t: string) => TYPES_SERVICE.find((x) => x.id === t)?.emoji ?? "🎓";

export type Prestataire = {
  id: string; user_id: string | null; type: TypeService; nom: string; description: string;
  ville: string; quartier: string; matieres: string; niveaux: string; tarif: string; publie: boolean; created_at: string;
  image?: string | null;   // chemin de l'image de l'annonce dans le stockage (bucket « services-images »)
};

export type StatutDemande = "nouvelle" | "transmise" | "validee" | "refusee";
export type Demande = {
  id: string; user_id: string; prestataire_id: string; prestataire_nom: string; nom_eleve: string; telephone: string;
  classe: string; message: string; statut: StatutDemande; created_at: string;
};
export const STATUT_DEMANDE: Record<StatutDemande, string> = { nouvelle: "Nouvelle", transmise: "Transmise", validee: "Validée", refusee: "Refusée" };

/** Lien WhatsApp (numéros du Burkina : on ajoute l'indicatif 226 si besoin). */
export function lienWhatsApp(telephone: string, texte: string): string {
  let n = telephone.replace(/\D/g, "");
  if (n.startsWith("00")) n = n.slice(2);
  if (n.length === 8) n = `226${n}`;
  return `https://wa.me/${n}?text=${encodeURIComponent(texte)}`;
}

/* ---------- image de l'annonce ---------- */
export const BUCKET_IMAGES_SERVICES = "services-images";
export const IMAGE_SERVICE_MAX = 3 * 1024 * 1024; // 3 Mo après réduction

/** Adresse publique de l'image d'une annonce (vide s'il n'y en a pas). */
export function urlImageService(chemin: string | null | undefined): string {
  if (!chemin) return "";
  return supabase.storage.from(BUCKET_IMAGES_SERVICES).getPublicUrl(chemin).data.publicUrl;
}

/** Envoie l'image d'une annonce (réduite pour se charger vite) et renvoie son chemin. */
export async function envoyerImageService(dossier: string, fichier: File): Promise<string> {
  if (!fichier.type.startsWith("image/")) throw new Error("Choisis une image (photo ou logo).");
  const { blob, ext } = await reduirePhoto(fichier, 1200, 0.82);
  if (blob.size > IMAGE_SERVICE_MAX) throw new Error("Image trop lourde (3 Mo maximum). Choisis une image plus légère.");
  const chemin = `${dossier}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext.replace(/[^a-z0-9]/g, "") || "jpg"}`;
  const { error } = await supabase.storage.from(BUCKET_IMAGES_SERVICES).upload(chemin, blob, { upsert: false, contentType: blob.type || "image/jpeg" });
  if (error) throw new Error("L'envoi de l'image a échoué. Vérifie ta connexion, puis réessaie.");
  return chemin;
}

export async function supprimerImageService(chemin: string | null | undefined) {
  if (chemin) await supabase.storage.from(BUCKET_IMAGES_SERVICES).remove([chemin]).catch(() => {});
}

/* ---------- Premium professionnel : tarifs et accès ---------- */
export type TarifsPro = { prixMensuel: number; prixAnnuel: number };
export const TARIFS_PRO_PAR_DEFAUT: TarifsPro = { prixMensuel: 5000, prixAnnuel: 50000 };
export const CLES_TARIFS_PRO = ["pro_prix_mensuel", "pro_prix_annuel"] as const;

const nombre = (v: string | undefined, defaut: number) => { const n = Number(v); return v !== undefined && v !== "" && Number.isFinite(n) && n >= 0 ? Math.round(n) : defaut; };

export async function lireTarifsPro(): Promise<TarifsPro> {
  const { data, error } = await db.from("app_textes").select("cle, valeur").in("cle", [...CLES_TARIFS_PRO]);
  if (error) throw error;
  const m: Record<string, string> = {};
  for (const l of (data ?? []) as { cle: string; valeur: string }[]) m[l.cle] = l.valeur;
  return { prixMensuel: nombre(m["pro_prix_mensuel"], TARIFS_PRO_PAR_DEFAUT.prixMensuel), prixAnnuel: nombre(m["pro_prix_annuel"], TARIFS_PRO_PAR_DEFAUT.prixAnnuel) };
}

export type EtatAccesPro = {
  chargement: boolean; erreur: string;
  acces: boolean;                 // Premium professionnel en cours
  actif: Abonnement | null;
  enAttente: Abonnement | null;
  tarifs: Tarifs;                 // numéros de paiement et instructions (les mêmes que pour les élèves)
  pro: TarifsPro;                 // prix du Premium professionnel
  recharger: () => Promise<void>;
};

/** Qui a le Premium professionnel ? La réponse vient de la base (fonction acces_pro), jamais du navigateur. */
export function useAccesPro(userId: string | undefined): EtatAccesPro {
  const [etat, setEtat] = useState<Omit<EtatAccesPro, "recharger">>({
    chargement: true, erreur: "", acces: false, actif: null, enAttente: null,
    tarifs: { obligatoire: true, prixMensuel: 0, prixAnnuel: 0, instructions: "", iaLimite: 1, orangeNumero: "", moovNumero: "", titulaire: "" },
    pro: TARIFS_PRO_PAR_DEFAUT,
  });
  const recharger = useCallback(async () => {
    if (!userId) { setEtat((e) => ({ ...e, chargement: false })); return; }
    const garde = lireCache<Omit<EtatAccesPro, "recharger">>(`acces-pro:${userId}`);
    if (garde) setEtat((e) => (e.chargement ? { ...garde, erreur: "" } : e));
    try {
      const [tarifs, pro, acces, abos] = await Promise.all([
        lireTarifs(),
        lireTarifsPro(),
        db.rpc("acces_pro", { _user_id: userId }),
        db.from("abonnements_pro").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
      ]);
      if (acces.error) throw acces.error;
      if (abos.error) throw abos.error;
      const liste = (abos.data ?? []) as Abonnement[];
      const maintenant = Date.now();
      const actif = liste.find((a) => a.statut === "actif" && a.fin && new Date(a.fin).getTime() > maintenant) ?? null;
      const enAttente = liste.find((a) => a.statut === "en_attente") ?? null;
      const neuf = { chargement: false, erreur: "", acces: acces.data === true, actif, enAttente, tarifs, pro };
      ecrireCache(`acces-pro:${userId}`, neuf);
      setEtat(neuf);
    } catch (e) { setEtat((x) => ({ ...x, chargement: false, erreur: msg(e) })); }
  }, [userId]);
  useEffect(() => { void recharger(); }, [recharger]);
  return { ...etat, recharger };
}

/** Demande de Premium professionnel : paiement Mobile Money, puis vérification par l'équipe ReviseBF. */
export async function demanderAbonnementPro(userId: string, plan: Plan, montant: number, reference: string, capture?: File | null): Promise<void> {
  const ref = reference.trim();
  if (!capture && ref.length < 4) throw new Error("Entre la référence de ta transaction (au moins 4 caractères) ou ajoute une capture d'écran de ton paiement.");
  if (ref && ref.length < 4) throw new Error("La référence est trop courte. Vérifie-la dans ton SMS, ou envoie seulement la capture d'écran.");
  const chemin = capture ? await envoyerCapture(userId, capture) : null;
  const ligne: Record<string, unknown> = { user_id: userId, plan, statut: "en_attente", reference: ref ? ref.slice(0, 80) : null, montant };
  if (chemin) ligne["capture"] = chemin;
  const { error } = await db.from("abonnements_pro").insert(ligne);
  if (error) {
    if (chemin) await supabase.storage.from(BUCKET_PAIEMENTS).remove([chemin]).catch(() => {});
    if (/abonnements_pro_une_attente|duplicate key/i.test(error.message)) throw new Error("Tu as déjà une demande en cours de vérification.");
    throw error;
  }
}
