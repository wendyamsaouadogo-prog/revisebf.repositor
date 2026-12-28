import { useEffect, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { ecrireCache, lireCache, supprimerCache } from "@/lib/cache";
import { envoyerImageService, IMAGE_SERVICE_MAX, supprimerImageService, TYPES_SERVICE, urlImageService, type Prestataire, type TypeService } from "@/lib/services";

/** Formulaire d'une fiche de présentation (professeur à domicile, librairie, lieu de cours d'appui).
 *  Utilisé par le professionnel (Premium professionnel) et par l'équipe ReviseBF (qui peut aussi publier). */
export function FormFiche({ userId, existant, admin = false, onFini, onAnnuler }: {
  userId: string | null;
  existant?: { fiche: Prestataire; telephone: string } | undefined;
  admin?: boolean;
  onFini: () => void | Promise<void>;
  onAnnuler: () => void;
}) {
  const f = existant?.fiche;
  // Sauvegarde automatique du brouillon d'une nouvelle fiche.
  const cleBrouillon = `fiche:${userId ?? "equipe"}`;
  const [b] = useState<Record<string, string>>(() => (f ? {} : (lireCache<Record<string, string>>(cleBrouillon) ?? {})));
  const [type, setType] = useState<TypeService>(f?.type ?? "tuteur");
  const [nom, setNom] = useState(f?.nom ?? b["nom"] ?? "");
  const [ville, setVille] = useState(f?.ville ?? b["ville"] ?? ""); const [quartier, setQuartier] = useState(f?.quartier ?? b["quartier"] ?? "");
  const [telephone, setTelephone] = useState(existant?.telephone ?? b["telephone"] ?? "");
  const [description, setDescription] = useState(f?.description ?? b["description"] ?? "");
  const [matieres, setMatieres] = useState(f?.matieres ?? b["matieres"] ?? ""); const [niveaux, setNiveaux] = useState(f?.niveaux ?? b["niveaux"] ?? "");
  const [tarif, setTarif] = useState(f?.tarif ?? b["tarif"] ?? "");
  const [publie, setPublie] = useState(f?.publie ?? false);
  const [err, setErr] = useState(""); const [occupe, setOccupe] = useState(false);
  // Image de l'annonce : celle déjà enregistrée, une nouvelle choisie, ou aucune (retirée)
  const [nouvelleImage, setNouvelleImage] = useState<File | null>(null);
  const [apercu, setApercu] = useState("");
  const [retirer, setRetirer] = useState(false);
  const fichierRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!f && (nom || ville || description || telephone)) ecrireCache(cleBrouillon, { nom, ville, quartier, telephone, description, matieres, niveaux, tarif });
  }, [f, cleBrouillon, nom, ville, quartier, telephone, description, matieres, niveaux, tarif]);
  useEffect(() => {
    if (!nouvelleImage) { setApercu(""); return; }
    const url = URL.createObjectURL(nouvelleImage); setApercu(url);
    return () => URL.revokeObjectURL(url);
  }, [nouvelleImage]);
  const imageActuelle = !retirer && f?.image ? urlImageService(f.image) : "";
  const imageAffichee = apercu || imageActuelle;
  const choisirImage = (fichier: File | undefined) => {
    setErr("");
    if (!fichier) return;
    if (!fichier.type.startsWith("image/")) return setErr("Choisis une image (photo ou logo).");
    if (fichier.size > IMAGE_SERVICE_MAX * 5) return setErr("Image trop lourde. Choisis une image plus légère.");
    setNouvelleImage(fichier); setRetirer(false);
  };

  const enregistrer = async () => {
    setErr("");
    if (nom.trim().length < 2) return setErr("Écris le nom (ou l'enseigne).");
    if (!ville.trim()) return setErr("Écris la ville.");
    if (telephone.replace(/\D/g, "").length < 8) return setErr("Écris un numéro de téléphone valide : l'équipe ReviseBF s'en sert pour te transmettre les demandes.");
    if (description.trim().length < 10) return setErr("Présente ton activité en quelques mots.");
    setOccupe(true);
    let cheminNeuf: string | null = null;
    try {
      const champs: Record<string, unknown> = {
        type, nom: nom.trim().slice(0, 80), ville: ville.trim().slice(0, 60), quartier: quartier.trim().slice(0, 60),
        description: description.trim().slice(0, 800), matieres: matieres.trim().slice(0, 200), niveaux: niveaux.trim().slice(0, 120),
        tarif: tarif.trim().slice(0, 120), publie: admin ? publie : false,   // un professionnel ne publie jamais lui-même
      };
      // Image : envoyée seulement si elle a changé (ainsi la fiche s'enregistre même sans image)
      if (nouvelleImage) { cheminNeuf = await envoyerImageService(admin ? (userId ?? "equipe") : (userId ?? "equipe"), nouvelleImage); champs["image"] = cheminNeuf; }
      else if (retirer && f?.image) champs["image"] = null;
      let id = f?.id;
      if (id) {
        const { error } = await db.from("services_prestataires").update(champs).eq("id", id);
        if (error) throw error;
      } else {
        const { data, error } = await db.from("services_prestataires").insert({ ...champs, user_id: userId }).select("id").single();
        if (error) throw error;
        id = (data as { id: string }).id;
      }
      const { error: e2 } = await db.from("services_contacts").upsert({ prestataire_id: id, telephone: telephone.trim().slice(0, 30) }, { onConflict: "prestataire_id" });
      if (e2) throw e2;
      if ((nouvelleImage || retirer) && f?.image) await supprimerImageService(f.image);   // l'ancienne image n'est plus utile
      supprimerCache(cleBrouillon);
      await onFini();
    } catch (e) { if (cheminNeuf) await supprimerImageService(cheminNeuf); setErr(msg(e)); } finally { setOccupe(false); }
  };

  return (
    <div className="card-soft space-y-3">
      <p className="font-display text-base font-extrabold tracking-tight">{f ? "Modifier la fiche" : "Nouvelle fiche"}</p>
      <div className="flex flex-wrap gap-2">
        {TYPES_SERVICE.map((t) => <button key={t.id} type="button" onClick={() => setType(t.id)} className={`pill !px-3 !py-1.5 text-xs ${type === t.id ? "pill-on" : ""}`}>{t.emoji} {t.nom}</button>)}
      </div>
      {/* Image de l'annonce */}
      <div className="space-y-2">
        <p className="text-xs font-semibold">Image de l'annonce (facultatif)</p>
        {imageAffichee && (
          <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
            <img src={imageAffichee} alt="Aperçu de l'image de l'annonce" className="aspect-video w-full object-cover" />
          </div>
        )}
        <input ref={fichierRef} type="file" accept="image/*" className="hidden" onChange={(e) => { choisirImage(e.target.files?.[0]); e.target.value = ""; }} />
        <div className="flex gap-2">
          <button type="button" onClick={() => fichierRef.current?.click()} className="btn-ghost flex-1 !py-2 text-xs"><ImagePlus className="h-4 w-4" /> {imageAffichee ? "Changer l'image" : "Insérer une image"}</button>
          {imageAffichee && <button type="button" onClick={() => { setNouvelleImage(null); setRetirer(true); }} className="btn-ghost !px-3 !py-2 text-xs text-destructive" aria-label="Retirer l'image"><Trash2 className="h-4 w-4" /></button>}
        </div>
        <p className="text-[11px] text-muted-foreground">Une photo de ton lieu, de ta librairie ou ton logo. Elle s'affiche avec ton annonce auprès des élèves.</p>
      </div>
      <label className="block space-y-1 text-xs font-semibold">Nom ou enseigne<input className="input font-normal" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={80} /></label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block space-y-1 text-xs font-semibold">Ville<input className="input font-normal" value={ville} onChange={(e) => setVille(e.target.value)} maxLength={60} /></label>
        <label className="block space-y-1 text-xs font-semibold">Quartier<input className="input font-normal" value={quartier} onChange={(e) => setQuartier(e.target.value)} maxLength={60} /></label>
      </div>
      <label className="block space-y-1 text-xs font-semibold">Téléphone (vu seulement par l'équipe ReviseBF, jamais par les élèves)
        <input className="input font-normal" inputMode="tel" placeholder="Ex. 70 00 00 00" value={telephone} onChange={(e) => setTelephone(e.target.value)} maxLength={30} />
      </label>
      <label className="block space-y-1 text-xs font-semibold">Présentation
        <textarea className="input min-h-28 font-normal" placeholder="Ton expérience, ce que tu proposes, tes horaires…" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={800} />
      </label>
      <label className="block space-y-1 text-xs font-semibold">{type === "librairie" ? "Ce que tu vends (facultatif)" : "Matières (facultatif)"}<input className="input font-normal" placeholder={type === "librairie" ? "Ex. Livres scolaires, cahiers, calculatrices" : "Ex. Maths, Physique-Chimie"} value={matieres} onChange={(e) => setMatieres(e.target.value)} maxLength={200} /></label>
      <label className="block space-y-1 text-xs font-semibold">Niveaux (facultatif)<input className="input font-normal" placeholder="Ex. 3e, Seconde, Terminale" value={niveaux} onChange={(e) => setNiveaux(e.target.value)} maxLength={120} /></label>
      <label className="block space-y-1 text-xs font-semibold">Tarif indicatif (facultatif)<input className="input font-normal" placeholder="Ex. 2 000 FCFA / heure" value={tarif} onChange={(e) => setTarif(e.target.value)} maxLength={120} /></label>
      {admin && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={publie} onChange={(e) => setPublie(e.target.checked)} /> Publiée (visible par les élèves abonnés)</label>}
      {!admin && <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">Après l'enregistrement, l'équipe ReviseBF relit ta fiche puis la publie. Chaque modification la remet en validation.</p>}
      {err && <p className="text-sm text-destructive">{err}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onAnnuler} className="btn-ghost flex-1">Annuler</button>
        <button type="button" onClick={() => void enregistrer()} disabled={occupe} className="btn-primary flex-1">{occupe ? "Enregistrement…" : "Enregistrer"}</button>
      </div>
    </div>
  );
}
