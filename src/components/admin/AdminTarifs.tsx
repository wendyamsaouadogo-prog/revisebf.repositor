import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { lireTarifs } from "@/lib/abonnement";
import { etatEspaceIA } from "@/lib/ia.functions";

/** Prix des abonnements, textes de paiement, limite de l'IA, interrupteur « abonnement obligatoire ». */
export function AdminTarifs() {
  const [charge, setCharge] = useState(false);
  const [obligatoire, setObligatoire] = useState(true);
  const [mensuel, setMensuel] = useState(""); const [annuel, setAnnuel] = useState("");
  const [instructions, setInstructions] = useState(""); const [limite, setLimite] = useState("");
  const [orange, setOrange] = useState(""); const [moov, setMoov] = useState(""); const [titulaire, setTitulaire] = useState("");
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [occupe, setOccupe] = useState(false);
  const [ia, setIa] = useState<{ configure: boolean; modele: string | null } | "inconnu" | null>(null);

  useEffect(() => {
    lireTarifs().then((t) => {
      setObligatoire(t.obligatoire); setMensuel(String(t.prixMensuel)); setAnnuel(String(t.prixAnnuel));
      setInstructions(t.instructions); setLimite(String(t.iaLimite));
      setOrange(t.orangeNumero); setMoov(t.moovNumero); setTitulaire(t.titulaire); setCharge(true);
    }).catch((e) => setErr(msg(e)));
    etatEspaceIA().then(setIa).catch(() => setIa("inconnu"));
  }, []);

  const enregistrer = async () => {
    setErr(""); setOk("");
    const m = Number(mensuel); const a = Number(annuel); const l = Number(limite);
    if (!Number.isInteger(m) || m < 0 || !Number.isInteger(a) || a < 0) return setErr("Les prix doivent être des nombres entiers (en FCFA).");
    if (!Number.isInteger(l) || l < 1 || l > 500) return setErr("La limite de questions par jour doit être entre 1 et 500.");
    if (!instructions.trim()) return setErr("Écris les instructions de paiement.");
    setOccupe(true);
    const lignes = [
      { cle: "abo_obligatoire", valeur: obligatoire ? "1" : "0" },
      { cle: "abo_prix_mensuel", valeur: String(m) },
      { cle: "abo_prix_annuel", valeur: String(a) },
      { cle: "abo_instructions", valeur: instructions.trim() },
      { cle: "ia_limite_jour", valeur: String(l) },
      { cle: "abo_orange_numero", valeur: orange.trim() },
      { cle: "abo_moov_numero", valeur: moov.trim() },
      { cle: "abo_titulaire", valeur: titulaire.trim() },
    ].map((x) => ({ ...x, updated_at: new Date().toISOString() }));
    const { error } = await db.from("app_textes").upsert(lignes, { onConflict: "cle" });
    setOccupe(false);
    if (error) return setErr(msg(error));
    setOk("✅ Enregistré.");
  };

  if (!charge && !err) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="space-y-3">
      <div className="card-soft space-y-2">
        <p className="text-sm font-semibold">Abonnement</p>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={obligatoire} onChange={(e) => setObligatoire(e.target.checked)} /> <span>Abonnement obligatoire pour les sujets payants et l'Espace IA<br /><span className="text-xs text-muted-foreground">Décoché : tout est ouvert à tous (pratique pendant les tests ou le lancement).</span></span></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1 text-xs font-semibold">Prix mensuel (FCFA)<input className="input" inputMode="numeric" value={mensuel} onChange={(e) => setMensuel(e.target.value.replace(/\D/g, ""))} /></label>
          <label className="space-y-1 text-xs font-semibold">Prix annuel (FCFA)<input className="input" inputMode="numeric" value={annuel} onChange={(e) => setAnnuel(e.target.value.replace(/\D/g, ""))} /></label>
        </div>
        <p className="pt-1 text-sm font-semibold">Numéros de paiement (affichés à l'élève)</p>
        <label className="block space-y-1 text-xs font-semibold">Numéro Orange Money<input className="input font-normal" inputMode="tel" placeholder="Ex. 07 00 00 00" value={orange} onChange={(e) => setOrange(e.target.value)} /></label>
        <label className="block space-y-1 text-xs font-semibold">Numéro Moov Money<input className="input font-normal" inputMode="tel" placeholder="Laisse vide si tu n'en as pas encore" value={moov} onChange={(e) => setMoov(e.target.value)} /></label>
        <label className="block space-y-1 text-xs font-semibold">Nom du titulaire (facultatif)<input className="input font-normal" placeholder="Ex. SAOUADOGO W E Epiphane" value={titulaire} onChange={(e) => setTitulaire(e.target.value)} /></label>
        <label className="block space-y-1 text-xs font-semibold">Instructions de paiement (texte complémentaire affiché à l'élève)
          <textarea className="input min-h-28 font-normal" placeholder="Ex. Envoie le montant exact, puis entre la référence de la transaction reçue par SMS." value={instructions} onChange={(e) => setInstructions(e.target.value)} />
        </label>
      </div>
      <div className="card-soft space-y-2">
        <p className="text-sm font-semibold">IA ReviseBF</p>
        <label className="block space-y-1 text-xs font-semibold">Questions par élève et par jour<input className="input" inputMode="numeric" value={limite} onChange={(e) => setLimite(e.target.value.replace(/\D/g, ""))} /></label>
        <p className="text-xs text-muted-foreground">
          {ia === null ? "Vérification de la clé de IA ReviseBF…"
            : ia === "inconnu" ? "Impossible de vérifier la clé de IA ReviseBF pour le moment."
            : ia.configure ? `✅ IA ReviseBF est active sur le serveur (modèle : ${ia.modele}).`
            : "⚠️ Clé de IA ReviseBF absente : ajoute la variable IA_API_KEY sur Vercel, puis redéploie."}
        </p>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      {ok && <p className="text-sm text-primary">{ok}</p>}
      <button onClick={() => void enregistrer()} disabled={occupe || !charge} className="btn-primary w-full">{occupe ? "Enregistrement…" : "Enregistrer"}</button>
    </div>
  );
}
