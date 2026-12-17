import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, ChevronRight, Eye, EyeOff, FileText, Image as ImageIcon, Pencil, Plus, Trash2, Type } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { db } from "@/lib/db";
import { CLASSES, getClasse } from "@/data/curriculum";
import { msg } from "@/lib/admin";
import { idMatiere, MATIERES, nomMatiere } from "@/lib/matieres";
import { Apercu } from "@/components/sujets/Apercu";
import {
  envoyerFichierSujet, lireTable, nomType, prochainOrdre, reduirePhoto, supprimerFichiersSujet, TAILLE_MAX, TYPES_SUJET,
  type FichierSujet, type RoleFichier, type Sujet, type TypeFichier, type TypeSujet,
} from "@/lib/sujets";
import { AdminAbonnes } from "@/components/admin/AdminAbonnes";
import { AdminTarifs } from "@/components/admin/AdminTarifs";

type Onglet = "sujets" | "abonnes" | "tarifs";
const ONGLETS: { id: Onglet; label: string }[] = [
  { id: "sujets", label: "Sujets" },
  { id: "abonnes", label: "Abonnés" },
  { id: "tarifs", label: "Tarifs & IA" },
];

/** Section payante : sujets et exercices, abonnés, tarifs et réglages de l'Espace IA. */
export function AdminSujets() {
  const [onglet, setOnglet] = useState<Onglet>("sujets");
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {ONGLETS.map((o) => (
          <button key={o.id} onClick={() => setOnglet(o.id)} className={`pill !px-2 !py-2 text-xs ${onglet === o.id ? "pill-on" : ""}`}>{o.label}</button>
        ))}
      </div>
      {onglet === "sujets" && <GestionSujets />}
      {onglet === "abonnes" && <AdminAbonnes />}
      {onglet === "tarifs" && <AdminTarifs />}
    </div>
  );
}

/* ---------- liste des sujets ---------- */
type Vue = { n: "liste" } | { n: "nouveau" } | { n: "edition"; sujet: Sujet };

function GestionSujets() {
  const [vue, setVue] = useState<Vue>({ n: "liste" });
  const [items, setItems] = useState<Sujet[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [filtre, setFiltre] = useState<"" | TypeSujet>("");
  const recharger = useCallback(async () => {
    try { setErreur(""); setItems(await lireTable<Sujet>("sujets", (q) => q)); } catch (e) { setErreur(msg(e)); }
  }, []);
  useEffect(() => { void recharger(); }, [recharger]);

  if (vue.n === "nouveau") return (
    <div className="space-y-3">
      <button onClick={() => setVue({ n: "liste" })} className="pill flex items-center gap-1.5 !px-3 text-xs"><ArrowLeft className="h-4 w-4" /> Retour</button>
      <FormSujet onFini={async (s) => { await recharger(); setVue({ n: "edition", sujet: s }); }} />
    </div>
  );
  if (vue.n === "edition") return <EditionSujet sujet={vue.sujet} retour={async () => { await recharger(); setVue({ n: "liste" }); }} />;

  if (erreur) return <p className="card-soft text-sm text-destructive">{erreur}</p>;
  if (!items) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  const visibles = items.filter((s) => !filtre || s.type === filtre);
  const agir = async (fn: () => Promise<unknown>) => { try { await fn(); await recharger(); } catch (e) { window.alert(msg(e)); } };
  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
        Les sujets sont des <b>brouillons</b> tant que tu ne les as pas <b>publiés</b> (icône œil). Un sujet « gratuit » sert d'essai : il se lit sans abonnement.
      </p>
      <button onClick={() => setVue({ n: "nouveau" })} className="btn-primary w-full"><Plus className="h-4 w-4" /> Nouveau sujet ou exercice</button>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFiltre("")} className={`pill !px-3 !py-1.5 text-xs ${!filtre ? "pill-on" : ""}`}>Tous ({items.length})</button>
        {TYPES_SUJET.map((t) => <button key={t.id} onClick={() => setFiltre(t.id)} className={`pill !px-3 !py-1.5 text-xs ${filtre === t.id ? "pill-on" : ""}`}>{t.court}</button>)}
      </div>
      {visibles.length === 0 && <p className="text-sm text-muted-foreground">Aucun sujet pour le moment.</p>}
      {visibles.map((s) => (
        <div key={s.id} className="feature-card space-y-2">
          <button onClick={() => setVue({ n: "edition", sujet: s })} className="flex w-full items-center gap-3 text-left">
            <span className="w-16 shrink-0"><Apercu id={s.id} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{s.titre}</span>
              <span className="block truncate text-xs text-muted-foreground">{nomType(s.type)} · {getClasse(s.classe)?.nom ?? s.classe} · {nomMatiere(s.matiere, s.classe)}{s.annee ? ` · ${s.annee}` : ""}</span>
            </span>
            {s.gratuit && <span className="shrink-0 rounded-full bg-gold/30 px-2 py-0.5 text-[10px] font-bold">Gratuit</span>}
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${s.publie ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{s.publie ? "Publié" : "Brouillon"}</span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
          <div className="flex items-center gap-1">
            <button aria-label={s.publie ? "Dépublier" : "Publier"} onClick={() => void agir(async () => { const { error } = await db.from("sujets").update({ publie: !s.publie }).eq("id", s.id); if (error) throw error; })} className="rounded-lg p-2 hover:bg-muted">{s.publie ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4 text-primary" />}</button>
            <button aria-label="Supprimer" onClick={() => { if (window.confirm(`Supprimer « ${s.titre} » avec tous ses fichiers ?`)) void agir(() => supprimerSujet(s.id)); }} className="ml-auto rounded-lg p-2 text-destructive hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

async function supprimerSujet(id: string) {
  const { data } = await db.from("sujets_fichiers").select("chemin").eq("sujet_id", id);
  await supprimerFichiersSujet(((data ?? []) as { chemin: string | null }[]).flatMap((f) => (f.chemin ? [f.chemin] : [])));
  const { error } = await db.from("sujets").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- formulaire d'un sujet (création et modification) ---------- */
function FormSujet({ initial, onFini }: { initial?: Sujet; onFini: (s: Sujet) => void | Promise<void> }) {
  const premiereClasse = CLASSES[0]?.id ?? "";
  const [titre, setTitre] = useState(initial?.titre ?? "");
  const [type, setType] = useState<TypeSujet>(initial?.type ?? "exercices");
  const [classe, setClasse] = useState(initial?.classe ?? premiereClasse);
  const [matiere, setMatiere] = useState(initial ? nomMatiere(initial.matiere, initial.classe) : "");
  const [annee, setAnnee] = useState(initial?.annee ? String(initial.annee) : "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [gratuit, setGratuit] = useState(initial?.gratuit ?? false);
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [occupe, setOccupe] = useState(false);
  const [enonces, setEnonces] = useState<File[]>([]);
  const [corriges, setCorriges] = useState<File[]>([]);

  const enregistrer = async () => {
    setErr(""); setOk("");
    if (!titre.trim()) return setErr("Donne un titre au sujet.");
    if (!matiere) return setErr("Écris la matière.");
    const a = annee.trim() ? Number(annee) : null;
    if (a !== null && (!Number.isInteger(a) || a < 1960 || a > 2100)) return setErr("Année invalide.");
    setOccupe(true);
    try {
      const ligne = { titre: titre.trim(), type, classe, matiere: idMatiere(matiere, classe), annee: a, description: description.trim(), gratuit };
      if (initial) {
        const { data, error } = await db.from("sujets").update(ligne).eq("id", initial.id).select().single();
        if (error) throw error;
        setOk("✅ Enregistré."); await onFini(data as Sujet);
      } else {
        const { data: tous } = await db.from("sujets").select("ordre");
        const ordre = prochainOrdre((tous ?? []) as { ordre: number }[]);
        const { data, error } = await db.from("sujets").insert({ ...ligne, ordre }).select().single();
        if (error) throw error;
        try {
          await joindreFichiers((data as Sujet).id, enonces, corriges);
        } catch (e) {
          window.alert(`Le sujet est créé, mais un fichier n'a pas été ajouté. ${msg(e)} Ajoute-le dans « Fichiers du sujet ».`);
        }
        await onFini(data as Sujet);
      }
    } catch (e) { setErr(msg(e)); } finally { setOccupe(false); }
  };

  return (
    <div className="card-soft space-y-2">
      <p className="text-sm font-semibold">{initial ? "Informations du sujet" : "Nouveau sujet ou exercice"}</p>
      <input className="input" placeholder="Titre (ex. BEPC 2023 — Mathématiques)" value={titre} onChange={(e) => setTitre(e.target.value)} />
      <select className="input" aria-label="Type" value={type} onChange={(e) => setType(e.target.value as TypeSujet)}>
        {TYPES_SUJET.map((t) => <option key={t.id} value={t.id}>{t.emoji} {t.label}</option>)}
      </select>
      <div className="grid grid-cols-2 gap-2">
        <select className="input" aria-label="Classe" value={classe} onChange={(e) => setClasse(e.target.value)}>
          {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
        <input className="input" aria-label="Matière" list="liste-matieres" placeholder="Matière (tape-la)" value={matiere} onChange={(e) => setMatiere(e.target.value)} />
        <datalist id="liste-matieres">{MATIERES.map((m) => <option key={m} value={m} />)}</datalist>
      </div>
      <input className="input" inputMode="numeric" placeholder="Année (facultatif, ex. 2023)" value={annee} onChange={(e) => setAnnee(e.target.value.replace(/\D/g, "").slice(0, 4))} />
      <textarea className="input min-h-20" placeholder="Description (facultatif) : durée, consignes, session…" value={description} onChange={(e) => setDescription(e.target.value)} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={gratuit} onChange={(e) => setGratuit(e.target.checked)} /> Sujet gratuit (essai, lisible sans abonnement)</label>
      {!initial && ([["Énoncé : PDF ou photos", setEnonces], ["Corrigé : PDF ou photos (facultatif)", setCorriges]] as const).map(([label, choisir]) => (
        <label key={label} className="block space-y-1 text-sm font-semibold">
          <span>{label}</span>
          <input type="file" accept="application/pdf,image/*" multiple className="input" onChange={(e) => choisir(Array.from(e.target.files ?? []))} />
        </label>
      ))}
      {err && <p className="text-sm text-destructive">{err}</p>}
      {ok && <p className="text-sm text-primary">{ok}</p>}
      <button onClick={() => void enregistrer()} disabled={occupe} className="btn-primary w-full">{occupe ? "Enregistrement…" : initial ? "Enregistrer" : "Créer le sujet"}</button>
    </div>
  );
}

/** Envoie les PDF et photos choisis dès la création du sujet. */
async function joindreFichiers(sujetId: string, enonces: File[], corriges: File[]) {
  let ordre = 0;
  for (const [role, liste] of [["sujet", enonces], ["corrige", corriges]] as const) {
    let page = 0;
    for (const f of liste) {
      const pdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name);
      let corps: Blob = f; let nom = f.name;
      if (!pdf) { const r = await reduirePhoto(f); corps = r.blob; nom = `page.${r.ext}`; }
      const chemin = await envoyerFichierSujet(sujetId, corps, nom);
      const titre = pdf ? f.name.replace(/\.[^.]+$/, "") : `Page ${++page}`;
      const { error } = await db.from("sujets_fichiers").insert({ sujet_id: sujetId, role, type: pdf ? "pdf" : "image", titre, chemin, ordre: ordre++ });
      if (error) { await supprimerFichiersSujet([chemin]); throw error; }
    }
  }
}

/* ---------- édition d'un sujet : informations + fichiers ---------- */
function EditionSujet({ sujet: depart, retour }: { sujet: Sujet; retour: () => void | Promise<void> }) {
  const [sujet, setSujet] = useState(depart);
  const basculer = async () => {
    const { data, error } = await db.from("sujets").update({ publie: !sujet.publie }).eq("id", sujet.id).select().single();
    if (error) return window.alert(msg(error));
    setSujet(data as Sujet);
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button onClick={() => void retour()} aria-label="Retour" className="pill !px-3"><ArrowLeft className="h-4 w-4" /></button>
        <p className="min-w-0 truncate text-sm font-semibold">{sujet.titre}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => void basculer()} className={sujet.publie ? "btn-ghost w-full text-xs" : "btn-primary w-full text-xs"}>
          {sujet.publie ? <><EyeOff className="h-4 w-4" /> Dépublier</> : <><Eye className="h-4 w-4" /> Publier</>}
        </button>
        <Link to="/sujets" search={{ type: "", classe: "", matiere: "", sujet: sujet.id }} className="btn-ghost w-full text-xs"><Eye className="h-4 w-4" /> Voir comme un élève</Link>
      </div>
      <p className="text-xs text-muted-foreground">{sujet.publie ? "Ce sujet est publié : les élèves le voient." : "Brouillon : les élèves ne le voient pas encore."}</p>
      <FormSujet initial={sujet} onFini={(s) => setSujet(s)} />
      <Fichiers sujet={sujet} />
    </div>
  );
}

/* ---------- fichiers d'un sujet ---------- */
const ROLES: { id: RoleFichier; label: string }[] = [{ id: "sujet", label: "Sujet / énoncé" }, { id: "corrige", label: "Corrigé" }];
const TYPES_FICHIER: { id: TypeFichier; label: string; icon: typeof FileText }[] = [
  { id: "pdf", label: "PDF", icon: FileText },
  { id: "image", label: "Photos", icon: ImageIcon },
  { id: "texte", label: "Texte", icon: Type },
];

async function deplacerFichier(items: FichierSujet[], index: number, sens: -1 | 1) {
  const j = index + sens;
  const a = items[index]; const b = items[j];
  if (!a || !b) return;
  const liste = [...items]; liste[index] = b; liste[j] = a;
  for (let i = 0; i < liste.length; i++) {
    const x = liste[i];
    if (x && x.ordre !== i) { const { error } = await db.from("sujets_fichiers").update({ ordre: i }).eq("id", x.id); if (error) throw error; }
  }
}

function Fichiers({ sujet }: { sujet: Sujet }) {
  const [items, setItems] = useState<FichierSujet[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [edition, setEdition] = useState<string | null>(null);
  const recharger = useCallback(async () => {
    try { setErreur(""); setItems(await lireTable<FichierSujet>("sujets_fichiers", (q) => q.eq("sujet_id", sujet.id))); } catch (e) { setErreur(msg(e)); }
  }, [sujet.id]);
  useEffect(() => { void recharger(); }, [recharger]);
  const agir = async (fn: () => Promise<unknown>) => { try { await fn(); await recharger(); } catch (e) { window.alert(msg(e)); } };

  if (erreur) return <p className="card-soft text-sm text-destructive">{erreur}</p>;
  if (!items) return <p className="text-sm text-muted-foreground">Chargement des fichiers…</p>;
  return (
    <div className="space-y-3">
      <h3 className="font-display text-base font-bold">Fichiers du sujet</h3>
      {items.length === 0 && <p className="text-sm text-muted-foreground">Aucun fichier. Ajoute l'énoncé, puis le corrigé, ci-dessous.</p>}
      {items.map((f, i) => (
        <div key={f.id} className="space-y-2">
          <div className="feature-card flex items-center gap-2">
            <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${f.role === "corrige" ? "bg-gold/30" : "bg-muted"}`}>{f.role === "corrige" ? "Corrigé" : "Sujet"}</span>
            <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-bold">{f.type === "pdf" ? "PDF" : f.type === "image" ? "Photo" : "Texte"}</span>
            <span className="min-w-0 flex-1 truncate text-sm">{f.titre || (f.type === "texte" ? (f.contenu ?? "").slice(0, 40) : f.chemin?.split("/").pop() ?? "—")}</span>
            <button aria-label="Monter" disabled={i === 0} onClick={() => void agir(() => deplacerFichier(items, i, -1))} className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
            <button aria-label="Descendre" disabled={i === items.length - 1} onClick={() => void agir(() => deplacerFichier(items, i, 1))} className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
            <button aria-label="Modifier" onClick={() => setEdition(edition === f.id ? null : f.id)} className="rounded-lg p-2 hover:bg-muted"><Pencil className="h-4 w-4" /></button>
            <button aria-label="Supprimer" onClick={() => { if (window.confirm("Supprimer ce fichier ?")) void agir(async () => { if (f.chemin) await supprimerFichiersSujet([f.chemin]); const { error } = await db.from("sujets_fichiers").delete().eq("id", f.id); if (error) throw error; }); }} className="rounded-lg p-2 text-destructive hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
          </div>
          {edition === f.id && <EditFichier f={f} onFini={async () => { setEdition(null); await recharger(); }} />}
        </div>
      ))}
      <FormFichier sujetId={sujet.id} ordreDepart={prochainOrdre(items)} onFini={recharger} />
    </div>
  );
}

function EditFichier({ f, onFini }: { f: FichierSujet; onFini: () => Promise<void> }) {
  const [titre, setTitre] = useState(f.titre);
  const [role, setRole] = useState<RoleFichier>(f.role);
  const [contenu, setContenu] = useState(f.contenu ?? "");
  const [err, setErr] = useState(""); const [occupe, setOccupe] = useState(false);
  const enregistrer = async () => {
    setErr("");
    if (f.type === "texte" && !contenu.trim()) return setErr("Le texte ne peut pas être vide.");
    setOccupe(true);
    const maj: Record<string, unknown> = { titre: titre.trim(), role };
    if (f.type === "texte") maj["contenu"] = contenu;
    const { error } = await db.from("sujets_fichiers").update(maj).eq("id", f.id);
    setOccupe(false);
    if (error) return setErr(msg(error));
    await onFini();
  };
  return (
    <div className="card-soft space-y-2">
      <p className="text-sm font-semibold">Modifier ce fichier</p>
      <input className="input" placeholder="Titre" value={titre} onChange={(e) => setTitre(e.target.value)} />
      <select className="input" aria-label="Rôle" value={role} onChange={(e) => setRole(e.target.value as RoleFichier)}>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select>
      {f.type === "texte" && <textarea className="input min-h-60" value={contenu} onChange={(e) => setContenu(e.target.value)} />}
      {err && <p className="text-sm text-destructive">{err}</p>}
      <div className="flex gap-2">
        <button onClick={() => void enregistrer()} disabled={occupe} className="btn-primary flex-1">{occupe ? "Enregistrement…" : "Enregistrer"}</button>
        <button onClick={() => void onFini()} className="btn-ghost">Annuler</button>
      </div>
    </div>
  );
}

function FormFichier({ sujetId, ordreDepart, onFini }: { sujetId: string; ordreDepart: number; onFini: () => Promise<void> }) {
  const [role, setRole] = useState<RoleFichier>("sujet");
  const [type, setType] = useState<TypeFichier>("pdf");
  const [titre, setTitre] = useState(""); const [texte, setTexte] = useState("");
  const [fichiers, setFichiers] = useState<File[]>([]); const [cle, setCle] = useState(0);
  const [etat, setEtat] = useState(""); const [err, setErr] = useState(""); const [occupe, setOccupe] = useState(false);

  const choisirType = (t: TypeFichier) => { setType(t); setErr(""); setEtat(""); setFichiers([]); setCle((k) => k + 1); };

  const ajouter = async () => {
    setErr(""); setEtat("");
    const envoyes: string[] = []; // déjà envoyés : à retirer si une étape échoue
    try {
      if (type === "texte") {
        if (!texte.trim()) return setErr("Écris le texte du sujet.");
        const { error } = await db.from("sujets_fichiers").insert({ sujet_id: sujetId, role, type, titre: titre.trim(), contenu: texte, ordre: ordreDepart });
        if (error) throw error;
      } else {
        if (!fichiers.length) return setErr("Choisis au moins un fichier.");
        setOccupe(true);
        let ordre = ordreDepart;
        for (let i = 0; i < fichiers.length; i++) {
          const f = fichiers[i]; if (!f) continue;
          if (type === "pdf" && f.size > TAILLE_MAX) throw new Error(`« ${f.name} » dépasse 50 Mo.`);
          setEtat(`Envoi ${i + 1} / ${fichiers.length}…`);
          let corps: Blob = f; let nom = f.name;
          if (type === "image") { const r = await reduirePhoto(f); corps = r.blob; nom = `page.${r.ext}`; }
          const chemin = await envoyerFichierSujet(sujetId, corps, nom);
          envoyes.push(chemin);
          const base = titre.trim() ? (fichiers.length > 1 ? `${titre.trim()} ${i + 1}` : titre.trim()) : type === "image" ? `Page ${i + 1}` : f.name.replace(/\.[^.]+$/, "");
          const { error } = await db.from("sujets_fichiers").insert({ sujet_id: sujetId, role, type, titre: base, chemin, ordre: ordre++ });
          if (error) throw error;
          envoyes.pop(); // enregistré : on ne le supprime plus
        }
      }
      setTitre(""); setTexte(""); setFichiers([]); setCle((k) => k + 1); setEtat("✅ Ajouté.");
      await onFini();
    } catch (e) {
      await supprimerFichiersSujet(envoyes);
      setErr(msg(e)); setEtat("");
    } finally { setOccupe(false); }
  };

  return (
    <div className="card-soft space-y-3">
      <p className="text-sm font-semibold">Ajouter un fichier</p>
      <select className="input" aria-label="Rôle" value={role} onChange={(e) => setRole(e.target.value as RoleFichier)}>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select>
      <div className="grid grid-cols-3 gap-2">
        {TYPES_FICHIER.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => choisirType(id)} className={`pill flex flex-col items-center gap-1 !px-1 !py-2 text-xs ${type === id ? "pill-on" : ""}`}><Icon className="h-4 w-4" />{label}</button>
        ))}
      </div>
      <input className="input" placeholder={type === "image" ? "Titre (facultatif, ex. Énoncé manuscrit)" : "Titre (facultatif)"} value={titre} onChange={(e) => setTitre(e.target.value)} />
      {type === "texte" ? (
        <>
          <textarea className="input min-h-40" placeholder={"# Exercice 1\n## Partie A\n- une puce\n\nUn paragraphe…"} value={texte} onChange={(e) => setTexte(e.target.value)} />
          <p className="text-xs text-muted-foreground"># titre · ## sous-titre · - puce · ligne vide = nouveau paragraphe.</p>
        </>
      ) : (
        <input key={cle} type="file" accept={type === "pdf" ? "application/pdf" : "image/*"} multiple className="input" onChange={(e) => setFichiers(Array.from(e.target.files ?? []))} />
      )}
      {type === "image" && <p className="text-xs text-muted-foreground">Tu peux choisir plusieurs photos : une page par photo, dans l'ordre choisi. Elles sont réduites automatiquement pour charger vite.</p>}
      {err && <p className="text-sm text-destructive">{err}</p>}
      {etat && <p className="text-sm text-primary">{etat}</p>}
      <button onClick={() => void ajouter()} disabled={occupe} className="btn-primary w-full">{occupe ? "Envoi en cours…" : "Ajouter"}</button>
    </div>
  );
}
