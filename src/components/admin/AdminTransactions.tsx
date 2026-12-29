import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { formaterFCFA, nomPlan } from "@/lib/abonnement";
import { verifierPaiement } from "@/lib/wariguai.functions";

type T = { id: string; offre: string; plan: string; montant: number; statut: string; created_at: string; user_id: string };

export function AdminTransactions() {
  const [liste, setListe] = useState<(T & { nom: string })[]>([]);
  const [err, setErr] = useState("");
  const charger = useCallback(async () => {
    const { data, error } = await db.from("paiements_wariguai").select("*").order("created_at", { ascending: false }).limit(50);
    if (error) return setErr(msg(error));
    const l = (data ?? []) as T[];
    const { data: p } = await db.from("profiles").select("id, nom").in("id", l.map((x) => x.user_id));
    const noms = new Map(((p ?? []) as { id: string; nom: string }[]).map((x) => [x.id, x.nom]));
    setListe(l.map((x) => ({ ...x, nom: noms.get(x.user_id) ?? "Élève" })));
  }, []);
  useEffect(() => { void charger(); }, [charger]);
  const total = liste.filter((x) => x.statut === "paye").reduce((s, x) => s + x.montant, 0);
  return (
    <div className="card-soft space-y-2">
      <p className="text-sm font-semibold">Transactions Wariguai · {formaterFCFA(total)} encaissés (50 dernières)</p>
      {err && <p className="text-xs text-destructive">{err}</p>}
      {liste.map((x) => (
        <div key={x.id} className="flex items-center gap-2 border-t border-border pt-2 text-xs">
          <p className="min-w-0 flex-1"><b>{x.nom}</b> · {x.offre === "pro" ? "Pro" : "Sujets"} {nomPlan(x.plan).toLowerCase()} · {formaterFCFA(x.montant)}<br />
            <span className="text-muted-foreground">{new Date(x.created_at).toLocaleString("fr-FR")} · {x.statut === "paye" ? "Payé" : x.statut === "echoue" ? "Échoué" : "En attente"}</span></p>
          {x.statut === "en_attente" && <button className="pill !text-xs" onClick={() => void verifierPaiement({ data: { id: x.id } }).then(charger, (e) => setErr(msg(e)))}>Vérifier</button>}
        </div>
      ))}
    </div>
  );
}
