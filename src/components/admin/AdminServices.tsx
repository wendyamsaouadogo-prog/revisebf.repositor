import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { dureeJours, formaterFCFA, lienCapture, nomPlan, type Abonnement, type Plan, type StatutAbo } from "@/lib/abonnement";
import {
  emojiTypeService, lienWhatsApp, lireTarifsPro, nomTypeService, STATUT_DEMANDE, TYPES_SERVICE, urlImageService,
  type Demande, type Prestataire, type StatutDemande, type TypeService,
} from "@/lib/services";
import { FormFiche } from "@/components/services/FormFiche";

type Onglet = "fiches" | "demandes" | "abonnes" | "tarifs";
const ONGLETS: { id: Onglet; label: string }[] = [
  { id: "demandes", label: "Demandes" },
  { id: "fiches", label: "Fiches" },
  { id: "abonnes", label: "Abonnés pro" },
  { id: "tarifs", label: "Tarifs pro" },
];

/** Section « Services éducatifs » : demandes des élèves, fiches des professionnels, abonnés et tarifs du Premium professionnel. */
export function AdminServices() {
  const [onglet, setOnglet] = useState<Onglet>("demandes");
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {ONGLETS.map((o) => (
          <button key={o.id} onClick={() => setOnglet(o.id)} className={`pill !px-1 !py-2 text-[11px] ${onglet === o.id ? "pill-on" : ""}`}>{o.label}</button>
        ))}
      </div>
      {onglet === "demandes" && <Demandes />}
      {onglet === "fiches" && <Fiches />}
      {onglet === "abonnes" && <AbonnesPro />}
      {onglet === "tarifs" && <TarifsPro />}
    </div>
  );
}

const jour = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "—");
const plusJours = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);
const BASE_ERR = " — vérifie que supabase-services-v1.sql a bien été exécuté.";

/* ---------- demandes des élèves ---------- */
function Demandes() {
  const [filtre, setFiltre] = useState<StatutDemande | "tous">("nouvelle");
  const [lignes, setLignes] = useState<Demande[] | null>(null);
  const [erreur, setErreur] = useState("");
  const recharger = useCallback(async () => {
    try {
      setErreur("");
      let q = db.from("services_demandes").select("*").order("created_at", { ascending: false }).limit(100);
      if (filtre !== "tous") q = q.eq("statut", filtre);
      const { data, error } = await q;
      if (error) throw error;
      setLignes((data ?? []) as Demande[]);
    } catch (e) { setErreur(msg(e)); }
  }, [filtre]);
  useEffect(() => { setLignes(null); void recharger(); }, [recharger]);

  const changer = async (d: Demande, statut: StatutDemande) => {
    const { error } = await db.from("services_demandes").update({ statut }).eq("id", d.id);
    if (error) return window.alert(msg(error));
    await recharger();
  };
  /** Ouvre WhatsApp vers le professionnel avec la demande, puis la marque « transmise ». */
  const transmettre = async (d: Demande) => {
    const { data } = await db.from("services_contacts").select("telephone").eq("prestataire_id", d.prestataire_id).maybeSingle();
    const tel = (data as { telephone: string } | null)?.telephone;
    if (!tel) return window.alert("Aucun numéro enregistré pour ce professionnel. Ajoute-le dans sa fiche.");
    const texte = `Bonjour, demande d'un élève via RéviseBF.\nÉlève : ${d.nom_eleve}${d.classe ? ` (${d.classe})` : ""}\nTéléphone : ${d.telephone}${d.message ? `\nBesoin : ${d.message}` : ""}`;
    window.open(lienWhatsApp(tel, texte), "_blank", "noopener");
    await changer(d, "transmise");
  };

  if (erreur) return <p className="card-soft text-sm text-destructive">{erreur}{BASE_ERR}</p>;
  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
        Les élèves ne voient jamais le numéro du professionnel. Touche <b>Transmettre (WhatsApp)</b> pour lui envoyer la demande, puis <b>Valider</b> quand c'est conclu.
      </p>
      <div className="flex flex-wrap gap-2">
        {([["nouvelle", "Nouvelles"], ["transmise", "Transmises"], ["validee", "Validées"], ["refusee", "Refusées"], ["tous", "Toutes"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setFiltre(id)} className={`pill !px-3 !py-1.5 text-xs ${filtre === id ? "pill-on" : ""}`}>{label}</button>
        ))}
      </div>
      {!lignes && <p className="text-sm text-muted-foreground">Chargement…</p>}
      {lignes?.length === 0 && <p className="text-sm text-muted-foreground">Aucune demande dans cette liste.</p>}
      {lignes?.map((d) => (
        <div key={d.id} className="feature-card space-y-2">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{d.nom_eleve}{d.classe ? ` · ${d.classe}` : ""}</p>
              <p className="text-xs">Tél : <a href={`tel:${d.telephone.replace(/\s+/g, "")}`} className="font-semibold text-primary underline">{d.telephone}</a></p>
              <p className="text-xs text-muted-foreground">Pour : {d.prestataire_nom || "—"} · le {jour(d.created_at)}</p>
              {d.message && <p className="mt-1 whitespace-pre-wrap text-sm">{d.message}</p>}
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${d.statut === "validee" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{STATUT_DEMANDE[d.statut]}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(d.statut === "nouvelle" || d.statut === "transmise") && <button onClick={() => void transmettre(d)} className="btn-primary flex-1 !py-2 text-xs">{d.statut === "nouvelle" ? "Transmettre (WhatsApp)" : "Retransmettre"}</button>}
            {d.statut === "transmise" && <button onClick={() => void changer(d, "validee")} className="btn-ghost flex-1 !py-2 text-xs">Valider</button>}
            {(d.statut === "nouvelle" || d.statut === "transmise") && <button onClick={() => { if (window.confirm(`Refuser la demande de ${d.nom_eleve} ?`)) void changer(d, "refusee"); }} className="btn-ghost flex-1 !py-2 text-xs">Refuser</button>}
            {(d.statut === "validee" || d.statut === "refusee") && <button onClick={() => void changer(d, "nouvelle")} className="btn-ghost flex-1 !py-2 text-xs">Remettre en « nouvelle »</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- fiches des professionnels ---------- */
type Fiche = { fiche: Prestataire; telephone: string };
function Fiches() {
  const [vue, setVue] = useState<{ n: "liste" } | { n: "form"; existant?: Fiche }>({ n: "liste" });
  const [items, setItems] = useState<Fiche[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [filtre, setFiltre] = useState<"" | TypeService>("");
  const recharger = useCallback(async () => {
    try {
      setErreur("");
      const { data, error } = await db.from("services_prestataires").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      const l = (data ?? []) as Prestataire[];
      const tels = new Map<string, string>();
      if (l.length) {
        const { data: c } = await db.from("services_contacts").select("prestataire_id, telephone");
        for (const r of (c ?? []) as { prestataire_id: string; telephone: string }[]) tels.set(r.prestataire_id, r.telephone);
      }
      setItems(l.map((fiche) => ({ fiche, telephone: tels.get(fiche.id) ?? "" })));
    } catch (e) { setErreur(msg(e)); }
  }, []);
  useEffect(() => { void recharger(); }, [recharger]);

  const agir = async (fn: () => PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await fn();
    if (error) return window.alert(error.message);
    await recharger();
  };

  if (vue.n === "form") return (
    <div className="space-y-3">
      <button onClick={() => setVue({ n: "liste" })} className="pill flex items-center gap-1.5 !px-3 text-xs"><ArrowLeft className="h-4 w-4" /> Retour</button>
      <FormFiche userId={vue.existant?.fiche.user_id ?? null} existant={vue.existant} admin onFini={async () => { await recharger(); setVue({ n: "liste" }); }} onAnnuler={() => setVue({ n: "liste" })} />
    </div>
  );
  if (erreur) return <p className="card-soft text-sm text-destructive">{erreur}{BASE_ERR}</p>;
  if (!items) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  const visibles = items.filter((x) => !filtre || x.fiche.type === filtre);
  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
        Une fiche est visible par les élèves abonnés quand elle est <b>publiée</b> (icône œil) et que le professionnel a un Premium professionnel actif. Les fiches « À valider » viennent des professionnels.
      </p>
      <button onClick={() => setVue({ n: "form" })} className="btn-primary w-full"><Plus className="h-4 w-4" /> Nouvelle fiche (créée par l'équipe)</button>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFiltre("")} className={`pill !px-3 !py-1.5 text-xs ${!filtre ? "pill-on" : ""}`}>Toutes ({items.length})</button>
        {TYPES_SERVICE.map((t) => <button key={t.id} onClick={() => setFiltre(t.id)} className={`pill !px-3 !py-1.5 text-xs ${filtre === t.id ? "pill-on" : ""}`}>{t.emoji} {t.pluriel}</button>)}
      </div>
      {visibles.length === 0 && <p className="text-sm text-muted-foreground">Aucune fiche pour le moment.</p>}
      {visibles.map((x) => (
        <div key={x.fiche.id} className="feature-card space-y-2">
          <div className="flex items-start gap-2">
            {x.fiche.image
              ? <img src={urlImageService(x.fiche.image)} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg border border-border object-cover" />
              : <span className="text-2xl" aria-hidden>{emojiTypeService(x.fiche.type)}</span>}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{x.fiche.nom}</p>
              <p className="text-xs text-muted-foreground">{nomTypeService(x.fiche.type)} · {[x.fiche.quartier, x.fiche.ville].filter(Boolean).join(", ")}</p>
              <p className="text-xs text-muted-foreground">Tél : {x.telephone || "—"} · {x.fiche.user_id ? "envoyée par le professionnel" : "créée par l'équipe"}</p>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${x.fiche.publie ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{x.fiche.publie ? "Publiée" : "À valider"}</span>
          </div>
          <p className="line-clamp-3 whitespace-pre-wrap text-xs">{x.fiche.description}</p>
          <div className="flex gap-2">
            <button onClick={() => void agir(() => db.from("services_prestataires").update({ publie: !x.fiche.publie }).eq("id", x.fiche.id))} className="btn-ghost flex-1 !py-2 text-xs">{x.fiche.publie ? <><EyeOff className="h-4 w-4" /> Dépublier</> : <><Eye className="h-4 w-4" /> Publier</>}</button>
            <button onClick={() => setVue({ n: "form", existant: x })} className="btn-ghost flex-1 !py-2 text-xs"><Pencil className="h-4 w-4" /> Modifier</button>
            <button onClick={() => { if (window.confirm(`Supprimer la fiche « ${x.fiche.nom} » ?`)) void agir(() => db.from("services_prestataires").delete().eq("id", x.fiche.id)); }} className="btn-ghost !px-3 !py-2 text-xs text-destructive" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- abonnés Premium professionnel ---------- */
type LigneAbo = Abonnement & { nom: string };
const STATUT_ABO: Record<StatutAbo, string> = { en_attente: "En attente", actif: "Actif", refuse: "Refusé", annule: "Annulé" };

function AbonnesPro() {
  const [filtre, setFiltre] = useState<"en_attente" | "actif" | "tous">("en_attente");
  const [lignes, setLignes] = useState<LigneAbo[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [prix, setPrix] = useState<{ mensuel: number; annuel: number } | null>(null);
  const recharger = useCallback(async () => {
    try {
      setErreur("");
      let q = db.from("abonnements_pro").select("*").order("created_at", { ascending: false }).limit(100);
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
      setLignes(abos.map((a) => ({ ...a, nom: noms.get(a.user_id) ?? "Professionnel" })));
    } catch (e) { setErreur(msg(e)); }
  }, [filtre]);
  useEffect(() => { setLignes(null); void recharger(); }, [recharger]);
  useEffect(() => { lireTarifsPro().then((t) => setPrix({ mensuel: t.prixMensuel, annuel: t.prixAnnuel })).catch(() => {}); }, []);

  const agir = async (fn: () => Promise<unknown>) => { try { await fn(); await recharger(); } catch (e) { window.alert(msg(e)); } };
  const activer = (a: LigneAbo) => agir(async () => {
    const maintenant = new Date();
    const { data } = await db.from("abonnements_pro").select("fin").eq("user_id", a.user_id).eq("statut", "actif").gt("fin", maintenant.toISOString()).order("fin", { ascending: false }).limit(1);
    const finEnCours = (data as { fin: string }[] | null)?.[0]?.fin;
    const debut = finEnCours && new Date(finEnCours) > maintenant ? new Date(finEnCours) : maintenant;
    const montant = a.montant ?? (prix ? (a.plan === "annuel" ? prix.annuel : prix.mensuel) : null);
    const { error } = await db.from("abonnements_pro").update({ statut: "actif", debut: debut.toISOString(), fin: plusJours(debut, dureeJours(a.plan)).toISOString(), montant }).eq("id", a.id);
    if (error) throw error;
  });
  const changer = (a: LigneAbo, statut: StatutAbo) => agir(async () => {
    const { error } = await db.from("abonnements_pro").update({ statut }).eq("id", a.id);
    if (error) throw error;
  });

  if (erreur) return <p className="card-soft text-sm text-destructive">{erreur}{BASE_ERR}</p>;
  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">Vérifie le paiement Mobile Money (montant, et référence ou capture d'écran), puis touche <b>Activer</b>.</p>
      <div className="grid grid-cols-3 gap-2">
        {([["en_attente", "En attente"], ["actif", "Actifs"], ["tous", "Tous"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setFiltre(id)} className={`pill !px-2 !py-2 text-xs ${filtre === id ? "pill-on" : ""}`}>{label}</button>
        ))}
      </div>
      {!lignes && <p className="text-sm text-muted-foreground">Chargement…</p>}
      {lignes?.length === 0 && <p className="text-sm text-muted-foreground">Aucun abonnement dans cette liste.</p>}
      {lignes?.map((a) => (
        <div key={a.id} className="feature-card space-y-2">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{a.nom}</p>
              <p className="text-xs text-muted-foreground">{nomPlan(a.plan)}{a.montant != null ? ` · ${formaterFCFA(a.montant)}` : ""} · demandé le {jour(a.created_at)}</p>
              {a.reference && <p className="text-xs">Référence : <b>{a.reference}</b></p>}
              {a.capture && <Capture chemin={a.capture} />}
              {a.statut === "actif" && <p className="text-xs text-muted-foreground">Du {jour(a.debut)} au {jour(a.fin)}{a.source === "offert" ? " · offert" : ""}</p>}
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${a.statut === "actif" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{STATUT_ABO[a.statut]}</span>
          </div>
          <div className="flex gap-2">
            {a.statut !== "actif" && <button onClick={() => { if (window.confirm(`Activer le Premium professionnel ${nomPlan(a.plan).toLowerCase()} de ${a.nom} ?`)) void activer(a); }} className="btn-primary flex-1 !py-2 text-xs">Activer</button>}
            {a.statut === "en_attente" && <button onClick={() => { if (window.confirm(`Refuser la demande de ${a.nom} ?`)) void changer(a, "refuse"); }} className="btn-ghost flex-1 !py-2 text-xs">Refuser</button>}
            {a.statut === "actif" && <button onClick={() => { if (window.confirm(`Annuler le Premium professionnel de ${a.nom} ? Ses fiches ne seront plus visibles.`)) void changer(a, "annule"); }} className="btn-ghost flex-1 !py-2 text-xs text-destructive">Annuler l'abonnement</button>}
          </div>
        </div>
      ))}
      <Offrir onFait={recharger} />
    </div>
  );
}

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
    if (!data?.length) setErr("Aucun compte trouvé.");
  };
  const offrir = async (p: { id: string; nom: string }, plan: Plan) => {
    if (!window.confirm(`Offrir un Premium professionnel ${nomPlan(plan).toLowerCase()} à ${p.nom} ?`)) return;
    setErr(""); setMsgOk("");
    const debut = new Date();
    const { error } = await db.from("abonnements_pro").insert({ user_id: p.id, plan, statut: "actif", montant: 0, debut: debut.toISOString(), fin: plusJours(debut, dureeJours(plan)).toISOString(), source: "offert" });
    if (error) return setErr(msg(error));
    setMsgOk(`✅ Premium professionnel offert à ${p.nom}.`); setProfils([]); setSaisie("");
    await onFait();
  };
  return (
    <div className="card-soft space-y-2">
      <p className="text-sm font-semibold">Offrir un Premium professionnel</p>
      <form onSubmit={(e) => void chercher(e)} className="flex gap-2">
        <input className="input" placeholder="Nom du compte…" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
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

function Capture({ chemin }: { chemin: string }) {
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
      {err && <p className="text-xs text-destructive">{err}</p>}
    </div>
  );
}

/* ---------- tarifs du Premium professionnel ---------- */
function TarifsPro() {
  const [mensuel, setMensuel] = useState(""); const [annuel, setAnnuel] = useState("");
  const [charge, setCharge] = useState(false);
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [occupe, setOccupe] = useState(false);
  useEffect(() => {
    lireTarifsPro().then((t) => { setMensuel(String(t.prixMensuel)); setAnnuel(String(t.prixAnnuel)); setCharge(true); }).catch((e) => setErr(msg(e)));
  }, []);
  const enregistrer = async () => {
    setErr(""); setOk("");
    const m = Number(mensuel); const a = Number(annuel);
    if (!Number.isInteger(m) || m < 0 || !Number.isInteger(a) || a < 0) return setErr("Les prix doivent être des nombres entiers (en FCFA).");
    setOccupe(true);
    const lignes = [{ cle: "pro_prix_mensuel", valeur: String(m) }, { cle: "pro_prix_annuel", valeur: String(a) }].map((x) => ({ ...x, updated_at: new Date().toISOString() }));
    const { error } = await db.from("app_textes").upsert(lignes, { onConflict: "cle" });
    setOccupe(false);
    if (error) return setErr(msg(error));
    setOk("✅ Enregistré.");
  };
  if (!charge && !err) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="card-soft space-y-2">
      <p className="text-sm font-semibold">Tarifs du Premium professionnel</p>
      <p className="text-xs text-muted-foreground">Séparés de ceux des élèves. Les numéros Orange Money / Moov Money restent ceux réglés dans Sujets → Tarifs & IA.</p>
      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1 text-xs font-semibold">Prix mensuel (FCFA)<input className="input" inputMode="numeric" value={mensuel} onChange={(e) => setMensuel(e.target.value.replace(/\D/g, ""))} /></label>
        <label className="space-y-1 text-xs font-semibold">Prix annuel (FCFA)<input className="input" inputMode="numeric" value={annuel} onChange={(e) => setAnnuel(e.target.value.replace(/\D/g, ""))} /></label>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      {ok && <p className="text-sm text-primary">{ok}</p>}
      <button onClick={() => void enregistrer()} disabled={occupe || !charge} className="btn-primary w-full">{occupe ? "Enregistrement…" : "Enregistrer"}</button>
    </div>
  );
}
