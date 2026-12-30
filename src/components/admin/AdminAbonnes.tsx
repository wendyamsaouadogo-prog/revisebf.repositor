import { useCallback, useEffect, useState } from "react";
import { AdminTransactions } from "@/components/admin/AdminTransactions";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { dureeJours, formaterFCFA, nomPlan, type Abonnement, type Plan, type StatutAbo } from "@/lib/abonnement";

type Ligne = Abonnement & { nom: string };
type Filtre = "actif" | "tous";
const STATUT: Record<StatutAbo, string> = { en_attente: "En attente", actif: "Actif", refuse: "Refusé", annule: "Annulé" };
const jour = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "—");
const plusJours = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

/** Abonnements : suivi des paiements Wariguai, annulation, abonnements offerts. */
export function AdminAbonnes() {
  const [filtre, setFiltre] = useState<Filtre>("actif");
  const [lignes, setLignes] = useState<Ligne[] | null>(null);
  const [erreur, setErreur] = useState("");

  const recharger = useCallback(async () => {
    try {
      setErreur("");
      let q = db.from("abonnements").select("*").order("created_at", { ascending: false }).limit(100);
      if (filtre !== "tous") q = q.eq("statut", filtre);
      const { data, error } = await q;
      if (error) throw error;
      const abos = (data ?? []) as Abonnement[];
      const ids = [...new Set(abos.map((a) => a.user_id))];
      const noms = new Map<string, string>();
      if (ids.length) {
        const { data: profils } = await db.from("profiles").select("id, nom").in("id", ids);
        for (const p of (profils ?? []) as { id: string; nom: string }[]) noms.set(p.id, p.nom);
      }
      setLignes(abos.map((a) => ({ ...a, nom: noms.get(a.user_id) ?? "Élève" })));
    } catch (e) { setErreur(msg(e)); }
  }, [filtre]);
  useEffect(() => { setLignes(null); void recharger(); }, [recharger]);

  const agir = async (fn: () => Promise<unknown>) => { try { await fn(); await recharger(); } catch (e) { window.alert(msg(e)); } };

  const changer = (a: Ligne, statut: StatutAbo) => agir(async () => {
    const { error } = await db.from("abonnements").update({ statut }).eq("id", a.id);
    if (error) throw error;
  });

  if (erreur) return <p className="card-soft text-sm text-destructive">{erreur}</p>;
  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
        Les paiements Wariguai activent l'abonnement automatiquement. Ici : suivi, annulation et abonnements offerts.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {([["actif", "Actifs"], ["tous", "Tous"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setFiltre(id)} className={`pill !px-2 !py-2 text-xs ${filtre === id ? "pill-on" : ""}`}>{label}</button>
        ))}
      </div>
      {!lignes && <p className="text-sm text-muted-foreground">Chargement…</p>}
      {lignes && lignes.length === 0 && <p className="text-sm text-muted-foreground">Aucun abonnement dans cette liste.</p>}
      {lignes?.map((a) => (
        <div key={a.id} className="feature-card space-y-2">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{a.nom}</p>
              <p className="text-xs text-muted-foreground">{nomPlan(a.plan)}{a.montant != null ? ` · ${formaterFCFA(a.montant)}` : ""} · créé le {jour(a.created_at)}</p>
              {a.statut === "actif" && <p className="text-xs text-muted-foreground">Du {jour(a.debut)} au {jour(a.fin)}{a.source === "offert" ? " · offert" : ""}</p>}
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${a.statut === "actif" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{STATUT[a.statut]}</span>
          </div>
          {a.statut === "actif" && <button onClick={() => { if (window.confirm(`Annuler l'abonnement de ${a.nom} ? L'accès sera retiré tout de suite.`)) void changer(a, "annule"); }} className="btn-ghost w-full !py-2 text-xs text-destructive">Annuler l'abonnement</button>}
        </div>
      ))}
      <AdminTransactions />
      <Offrir onFait={recharger} />
    </div>
  );
}

/** Offrir un abonnement à un élève (cadeau, test, paiement reçu en main propre…). */
function Offrir({ onFait }: { onFait: () => Promise<void> }) {
  const [saisie, setSaisie] = useState("");
  const [profils, setProfils] = useState<{ id: string; nom: string }[]>([]);
  const [msgOk, setMsgOk] = useState(""); const [err, setErr] = useState("");
  const chercher = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setMsgOk("");
    const t = saisie.replace(/[%_,]/g, "").trim();
    if (t.length < 2) return setErr("Écris au moins 2 lettres du nom.");
    const { data, error } = await db.from("profiles").select("id, nom").ilike("nom", `%${t}%`).limit(8);
    if (error) return setErr(msg(error));
    setProfils((data ?? []) as { id: string; nom: string }[]);
    if (!data?.length) setErr("Aucun élève trouvé.");
  };
  const offrir = async (p: { id: string; nom: string }, plan: Plan) => {
    if (!window.confirm(`Offrir un abonnement ${nomPlan(plan).toLowerCase()} à ${p.nom} ?`)) return;
    setErr(""); setMsgOk("");
    const debut = new Date();
    const { error } = await db.from("abonnements").insert({ user_id: p.id, plan, statut: "actif", montant: 0, debut: debut.toISOString(), fin: plusJours(debut, dureeJours(plan)).toISOString(), source: "offert" });
    if (error) return setErr(msg(error));
    setMsgOk(`✅ Abonnement offert à ${p.nom}.`); setProfils([]); setSaisie("");
    await onFait();
  };
  return (
    <div className="card-soft space-y-2">
      <p className="text-sm font-semibold">Offrir un abonnement</p>
      <form onSubmit={(e) => void chercher(e)} className="flex gap-2">
        <input className="input" placeholder="Nom de l'élève…" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
        <button className="btn-primary !px-4" type="submit">Chercher</button>
      </form>
      {err && <p className="text-sm text-destructive">{err}</p>}
      {msgOk && <p className="text-sm text-primary">{msgOk}</p>}
      {profils.map((p) => (
        <div key={p.id} className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-sm">{p.nom}</span>
          <button onClick={() => void offrir(p, "mensuel")} className="pill !px-3 !py-1.5 text-xs">1 mois</button>
          <button onClick={() => void offrir(p, "annuel")} className="pill !px-3 !py-1.5 text-xs">1 an</button>
        </div>
      ))}
    </div>
  );
}

