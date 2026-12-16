import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { dureeJours, formaterFCFA, lienCapture, nomPlan, lireTarifs, type Abonnement, type Plan, type StatutAbo, type Tarifs } from "@/lib/abonnement";

type Ligne = Abonnement & { nom: string };
type Filtre = "en_attente" | "actif" | "tous";
const STATUT: Record<StatutAbo, string> = { en_attente: "En attente", actif: "Actif", refuse: "Refusé", annule: "Annulé" };
const jour = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "—");
const plusJours = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

/** Abonnements : validation des paiements Mobile Money, annulation, abonnements offerts. */
export function AdminAbonnes() {
  const [filtre, setFiltre] = useState<Filtre>("en_attente");
  const [lignes, setLignes] = useState<Ligne[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [tarifs, setTarifs] = useState<Tarifs | null>(null);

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
  useEffect(() => { lireTarifs().then(setTarifs).catch(() => {}); }, []);

  const agir = async (fn: () => Promise<unknown>) => { try { await fn(); await recharger(); } catch (e) { window.alert(msg(e)); } };

  /** Active un abonnement : si l'élève en a déjà un en cours, la nouvelle période s'ajoute à la suite. */
  const activer = (a: Ligne) => agir(async () => {
    const maintenant = new Date();
    const { data } = await db.from("abonnements").select("fin").eq("user_id", a.user_id).eq("statut", "actif").gt("fin", maintenant.toISOString()).order("fin", { ascending: false }).limit(1);
    const finEnCours = (data as { fin: string }[] | null)?.[0]?.fin;
    const debut = finEnCours && new Date(finEnCours) > maintenant ? new Date(finEnCours) : maintenant;
    const montant = a.montant ?? (tarifs ? (a.plan === "annuel" ? tarifs.prixAnnuel : tarifs.prixMensuel) : null);
    const { error } = await db.from("abonnements").update({ statut: "actif", debut: debut.toISOString(), fin: plusJours(debut, dureeJours(a.plan)).toISOString(), montant }).eq("id", a.id);
    if (error) throw error;
  });
  const changer = (a: Ligne, statut: StatutAbo) => agir(async () => {
    const { error } = await db.from("abonnements").update({ statut }).eq("id", a.id);
    if (error) throw error;
  });

  if (erreur) return <p className="card-soft text-sm text-destructive">{erreur} — vérifie que supabase-sujets-v1.sql a bien été exécuté.</p>;
  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
        Quand un élève envoie sa demande, vérifie le paiement Mobile Money (montant, et référence ou capture d'écran), puis touche <b>Activer</b>.
      </p>
      <div className="grid grid-cols-3 gap-2">
        {([["en_attente", "En attente"], ["actif", "Actifs"], ["tous", "Tous"]] as const).map(([id, label]) => (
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
              <p className="text-xs text-muted-foreground">{nomPlan(a.plan)}{a.montant != null ? ` · ${formaterFCFA(a.montant)}` : ""} · demandé le {jour(a.created_at)}</p>
              {a.reference && <p className="text-xs">Référence : <b>{a.reference}</b></p>}
              {a.capture && <CapturePaiement chemin={a.capture} />}
              {a.statut === "actif" && <p className="text-xs text-muted-foreground">Du {jour(a.debut)} au {jour(a.fin)}{a.source === "offert" ? " · offert" : ""}</p>}
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${a.statut === "actif" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{STATUT[a.statut]}</span>
          </div>
          <div className="flex gap-2">
            {a.statut !== "actif" && <button onClick={() => { if (window.confirm(`Activer l'abonnement ${nomPlan(a.plan).toLowerCase()} de ${a.nom} ?`)) void activer(a); }} className="btn-primary flex-1 !py-2 text-xs">Activer</button>}
            {a.statut === "en_attente" && <button onClick={() => { if (window.confirm(`Refuser la demande de ${a.nom} ?`)) void changer(a, "refuse"); }} className="btn-ghost flex-1 !py-2 text-xs">Refuser</button>}
            {a.statut === "actif" && <button onClick={() => { if (window.confirm(`Annuler l'abonnement de ${a.nom} ? L'accès sera retiré tout de suite.`)) void changer(a, "annule"); }} className="btn-ghost flex-1 !py-2 text-xs text-destructive">Annuler l'abonnement</button>}
          </div>
        </div>
      ))}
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

/** Capture d'écran du paiement envoyée par l'élève (lien temporaire, visible seulement par l'équipe ReviseBF). */
function CapturePaiement({ chemin }: { chemin: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState(""); const [occupe, setOccupe] = useState(false);
  const voir = async () => {
    setOccupe(true); setErr("");
    try { setUrl(await lienCapture(chemin)); } catch (e) { setErr(msg(e)); } finally { setOccupe(false); }
  };
  if (url) return (
    <div className="space-y-1">
      <a href={url} target="_blank" rel="noreferrer"><img src={url} alt="Capture du paiement" className="max-h-72 w-full rounded-xl border border-border object-contain" /></a>
      <button type="button" onClick={() => setUrl(null)} className="text-xs font-semibold text-primary underline">Masquer la capture</button>
    </div>
  );
  return (
    <div>
      <button type="button" onClick={() => void voir()} disabled={occupe} className="text-xs font-semibold text-primary underline">{occupe ? "Chargement…" : "📷 Voir la capture d'écran"}</button>
      {err && <p className="text-xs text-destructive">{err} — vérifie que supabase-premium-v2.sql a bien été exécuté.</p>}
    </div>
  );
}
