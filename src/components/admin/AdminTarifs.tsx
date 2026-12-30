import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { formaterFCFA, lireTarifs } from "@/lib/abonnement";
import { etatEspaceIA } from "@/lib/ia.functions";

/** Prix des abonnements, textes de paiement, limite de l'IA, interrupteur « abonnement obligatoire ». */
export function AdminTarifs() {
  const [charge, setCharge] = useState(false);
  const [obligatoire, setObligatoire] = useState(true);
  const [mensuel, setMensuel] = useState(""); const [annuel, setAnnuel] = useState("");
  const [limite, setLimite] = useState("");
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [occupe, setOccupe] = useState(false);
  const [ia, setIa] = useState<{ configure: boolean; modele: string | null } | "inconnu" | null>(null);

  useEffect(() => {
    lireTarifs().then((t) => {
      setObligatoire(t.obligatoire); setMensuel(String(t.prixMensuel)); setAnnuel(String(t.prixAnnuel));
      setLimite(String(t.iaLimite)); setCharge(true);
    }).catch((e) => setErr(msg(e)));
    etatEspaceIA().then(setIa).catch(() => setIa("inconnu"));
  }, []);

  const enregistrer = async () => {
    setErr(""); setOk("");
    const m = Number(mensuel); const a = Number(annuel); const l = Number(limite);
    if (!Number.isInteger(m) || m < 0 || !Number.isInteger(a) || a < 0) return setErr("Les prix doivent être des nombres entiers (en FCFA).");
    if (!Number.isInteger(l) || l < 1 || l > 500) return setErr("La limite de questions par jour doit être entre 1 et 500.");
    setOccupe(true);
    const lignes = [
      { cle: "abo_obligatoire", valeur: obligatoire ? "1" : "0" },
      { cle: "abo_prix_mensuel", valeur: String(m) },
      { cle: "abo_prix_annuel", valeur: String(a) },
      { cle: "ia_limite_jour", valeur: String(l) },
    ].map((x) => ({ ...x, updated_at: new Date().toISOString() }));
    const { error } = await db.from("app_textes").upsert(lignes, { onConflict: "cle" });
    if (error) { setOccupe(false); return setErr(msg(error)); }
    // On relit la base : ce qui s'affiche ici est exactement ce que voient les élèves.
    try {
      const t = await lireTarifs();
      if (t.prixMensuel !== m || t.prixAnnuel !== a) setErr("La base n'a pas gardé ces prix. Contacte le responsable technique.");
      else setOk(`✅ Enregistré. Les élèves voient : ${formaterFCFA(t.prixMensuel)} par mois et ${formaterFCFA(t.prixAnnuel)} par an.`);
    } catch (e) { setErr(msg(e)); }
    setOccupe(false);
  };

  if (!charge && !err) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="space-y-3">
      <div className="card-soft space-y-2">
        <p className="text-sm font-semibold">Abonnement des élèves</p>
        <p className="text-xs text-muted-foreground">Les prix des professionnels se règlent dans Services → Tarifs pro. Un prix à 0 désactive le paiement de cette formule.</p>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={obligatoire} onChange={(e) => setObligatoire(e.target.checked)} /> <span>Abonnement obligatoire pour les sujets payants et l'Espace IA<br /><span className="text-xs text-muted-foreground">Décoché : tout est ouvert à tous (pratique pendant les tests ou le lancement).</span></span></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1 text-xs font-semibold">Prix mensuel (FCFA)<input className="input" inputMode="numeric" value={mensuel} onChange={(e) => setMensuel(e.target.value.replace(/\D/g, ""))} /></label>
          <label className="space-y-1 text-xs font-semibold">Prix annuel (FCFA)<input className="input" inputMode="numeric" value={annuel} onChange={(e) => setAnnuel(e.target.value.replace(/\D/g, ""))} /></label>
        </div>
      </div>
      <div className="card-soft space-y-2">
        <p className="text-sm font-semibold">IA ReviseBF</p>
        <label className="block space-y-1 text-xs font-semibold">Questions par élève et par jour<input className="input" inputMode="numeric" value={limite} onChange={(e) => setLimite(e.target.value.replace(/\D/g, ""))} /></label>
        <p className="text-xs text-muted-foreground">
          {ia === null ? "Vérification de la clé de IA ReviseBF…"
            : ia === "inconnu" ? "Impossible de vérifier la clé de IA ReviseBF pour le moment."
            : ia.configure ? `✅ IA ReviseBF est active sur le serveur (modèle : ${ia.modele}).`
            : "⚠️ IA ReviseBF n'est pas encore activée. Contacte le responsable technique."}
        </p>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      {ok && <p className="text-sm text-primary">{ok}</p>}
      <button onClick={() => void enregistrer()} disabled={occupe || !charge} className="btn-primary w-full">{occupe ? "Enregistrement…" : "Enregistrer"}</button>
    </div>
  );
}
