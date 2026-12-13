import { useCallback, useEffect, useRef, useState } from "react";
import { cheminsInseres } from "@/lib/cours-texte";
import { ArrowDown, ArrowLeft, ArrowUp, ChevronRight, Eye, EyeOff, FileText, Image as ImageIcon, Pencil, Plus, Trash2, Type, Video } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { db } from "@/lib/db";
import { CLASSES } from "@/data/curriculum";
import { msg } from "@/lib/admin";
import {
  assemblerChapitresVideo, envoyerFichier, lireLienVideo, lireTable, separerChapitresVideo, prochainOrdre, reduirePhoto, supprimerFichier, TAILLE_MAX,
  type Chapitre, type LeconCours, type Ressource, type TypeRessource,
} from "@/lib/cours";

/* ---------- petits outils ---------- */
function useListe<T>(chercher: () => Promise<T[]>, cle: string) {
  const [items, setItems] = useState<T[] | null>(null);
  const [erreur, setErreur] = useState("");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recharger = useCallback(async () => { try { setErreur(""); setItems(await chercher()); } catch (e) { setErreur(msg(e)); } }, [cle]);
  useEffect(() => { setItems(null); void recharger(); }, [recharger]);
  return { items, erreur, recharger };
}
const Erreur = ({ texte }: { texte: string }) => <p className="card-soft text-sm text-destructive">{texte} — vérifie que supabase-cours-v1.sql a bien été exécuté.</p>;

/** Échange la place d'un élément avec son voisin (haut/bas), en renumérotant proprement. */
async function deplacer<T extends { id: string; ordre: number }>(table: string, items: T[], index: number, sens: -1 | 1) {
  const j = index + sens;
  if (j < 0 || j >= items.length) return;
  const liste = [...items];
  const a = liste[index]; const b = liste[j];
  if (!a || !b) return;
  liste[index] = b; liste[j] = a;
  for (let i = 0; i < liste.length; i++) {
    const x = liste[i];
    if (x && x.ordre !== i) {
      const { error } = await db.from(table).update({ ordre: i }).eq("id", x.id);
      if (error) throw error;
    }
  }
}

type Vue =
  | { n: "classes" }
  | { n: "matieres"; classe: string; nomClasse: string }
  | { n: "programme"; classe: string; nomClasse: string; matiere: string; nomMatiere: string }
  | { n: "chapitres"; classe: string; nomClasse: string; matiere: string; nomMatiere: string }
  | { n: "lecons"; classe: string; nomClasse: string; matiere: string; nomMatiere: string; chapitre: Chapitre }
  | { n: "ressources"; classe: string; nomClasse: string; matiere: string; nomMatiere: string; chapitre: Chapitre; lecon: LeconCours; depuisProgramme?: boolean };

/* ---------- écran principal ---------- */
export function AdminCours() {
  const [vue, setVue] = useState<Vue>({ n: "classes" });
  const retour = () => {
    if (vue.n === "matieres") setVue({ n: "classes" });
    else if (vue.n === "chapitres" || vue.n === "programme") setVue({ n: "matieres", classe: vue.classe, nomClasse: vue.nomClasse });
    else if (vue.n === "lecons") setVue({ n: "chapitres", classe: vue.classe, nomClasse: vue.nomClasse, matiere: vue.matiere, nomMatiere: vue.nomMatiere });
    else if (vue.n === "ressources" && vue.depuisProgramme) setVue({ n: "programme", classe: vue.classe, nomClasse: vue.nomClasse, matiere: vue.matiere, nomMatiere: vue.nomMatiere });
    else if (vue.n === "ressources") setVue({ n: "lecons", classe: vue.classe, nomClasse: vue.nomClasse, matiere: vue.matiere, nomMatiere: vue.nomMatiere, chapitre: vue.chapitre });
  };
  const chemin = vue.n === "classes" ? "Classes" : vue.n === "matieres" ? vue.nomClasse
    : vue.n === "programme" ? `${vue.nomClasse} › ${vue.nomMatiere} › Leçons du programme`
    : vue.n === "chapitres" ? `${vue.nomClasse} › ${vue.nomMatiere}`
    : vue.n === "lecons" ? `${vue.nomClasse} › ${vue.nomMatiere} › ${vue.chapitre.titre}`
    : `${vue.chapitre.titre} › ${vue.lecon.titre}`;
  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
        Les chapitres et leçons sont des <b>brouillons</b> tant que tu ne les as pas <b>publiés</b> (icône œil). Les élèves ne voient que le publié.
      </p>
      <div className="flex items-center gap-2">
        {vue.n !== "classes" && <button onClick={retour} aria-label="Retour" className="pill !px-3"><ArrowLeft className="h-4 w-4" /></button>}
        <p className="min-w-0 truncate text-sm font-semibold">{chemin}</p>
      </div>
      {vue.n === "classes" && (
        <div className="space-y-2">
          {CLASSES.map((c) => (
            <button key={c.id} onClick={() => setVue({ n: "matieres", classe: c.id, nomClasse: c.nom })} className="feature-card flex w-full items-center justify-between text-left">
              <span className="font-semibold">{c.nom}</span><ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </div>
      )}
      {vue.n === "matieres" && (
        <div className="space-y-2">
          {(CLASSES.find((c) => c.id === vue.classe)?.matieres ?? []).map((m) => (
            <div key={m.id} className="feature-card space-y-2">
              <p className="flex items-center gap-3"><span className="text-xl">{m.emoji}</span><span className="font-semibold">{m.nom}</span></p>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setVue({ n: "programme", classe: vue.classe, nomClasse: vue.nomClasse, matiere: m.id, nomMatiere: m.nom })} className="btn-primary w-full text-xs">Leçons du programme</button>
                <button onClick={() => setVue({ n: "chapitres", classe: vue.classe, nomClasse: vue.nomClasse, matiere: m.id, nomMatiere: m.nom })} className="btn-ghost w-full text-xs">Ajout manuel</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {vue.n === "programme" && <VueProgramme classe={vue.classe} matiere={vue.matiere} ouvrir={(chapitre, lecon) => setVue({ ...vue, n: "ressources", chapitre, lecon, depuisProgramme: true })} />}
      {vue.n === "chapitres" && <VueChapitres classe={vue.classe} matiere={vue.matiere} ouvrir={(chapitre) => setVue({ ...vue, n: "lecons", chapitre })} />}
      {vue.n === "lecons" && <VueLecons chapitre={vue.chapitre} ouvrir={(lecon) => setVue({ ...vue, n: "ressources", lecon })} />}
      {vue.n === "ressources" && <VueRessources lecon={vue.lecon} classe={vue.classe} matiere={vue.matiere} />}
    </div>
  );
}

/* ---------- ligne commune chapitre / leçon ---------- */
function Ligne({ titre, publie, haut, bas, onOuvrir, onPublier, onRenommer, onSupprimer, onHaut, onBas }: {
  titre: string; publie: boolean; haut: boolean; bas: boolean;
  onOuvrir: () => void; onPublier: () => void; onRenommer: () => void; onSupprimer: () => void; onHaut: () => void; onBas: () => void;
}) {
  return (
    <div className="feature-card space-y-2">
      <button onClick={onOuvrir} className="flex w-full items-center gap-2 text-left">
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{titre}</span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${publie ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{publie ? "Publié" : "Brouillon"}</span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>
      <div className="flex items-center gap-1">
        <button aria-label={publie ? "Dépublier" : "Publier"} onClick={onPublier} className="rounded-lg p-2 hover:bg-muted">{publie ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4 text-primary" />}</button>
        <button aria-label="Monter" onClick={onHaut} disabled={!haut} className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
        <button aria-label="Descendre" onClick={onBas} disabled={!bas} className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
        <button aria-label="Renommer" onClick={onRenommer} className="rounded-lg p-2 hover:bg-muted"><Pencil className="h-4 w-4" /></button>
        <button aria-label="Supprimer" onClick={onSupprimer} className="ml-auto rounded-lg p-2 text-destructive hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

function FormAjout({ titre, placeholder, onAjouter }: { titre: string; placeholder: string; onAjouter: (t: string) => Promise<void> }) {
  const [t, setT] = useState(""); const [occupe, setOccupe] = useState(false);
  const go = async () => { if (!t.trim()) return; setOccupe(true); try { await onAjouter(t.trim()); setT(""); } catch (e) { window.alert(msg(e)); } finally { setOccupe(false); } };
  return (
    <div className="card-soft space-y-2">
      <p className="text-sm font-semibold">{titre}</p>
      <input className="input" placeholder={placeholder} value={t} onChange={(e) => setT(e.target.value)} />
      <button onClick={() => void go()} disabled={occupe || !t.trim()} className="btn-primary w-full"><Plus className="h-4 w-4" /> Ajouter</button>
    </div>
  );
}

/* ---------- leçons du programme (déjà préinscrites) ---------- */
const CHAPITRE_PROGRAMME = "Leçons du programme";
function VueProgramme({ classe, matiere, ouvrir }: { classe: string; matiere: string; ouvrir: (c: Chapitre, l: LeconCours) => void }) {
  const lecons = CLASSES.find((c) => c.id === classe)?.matieres.find((m) => m.id === matiere)?.lecons ?? [];
  const [existantes, setExistantes] = useState<LeconCours[] | null>(null);
  const [chapitre, setChapitre] = useState<Chapitre | null>(null);
  const [occupe, setOccupe] = useState<string | null>(null);
  useEffect(() => {
    let annule = false;
    (async () => {
      const ch = (await lireTable<Chapitre>("cours_chapitres", (q) => q.eq("classe", classe).eq("matiere", matiere).eq("titre", CHAPITRE_PROGRAMME)))[0] ?? null;
      const ls = ch ? await lireTable<LeconCours>("cours_lecons", (q) => q.eq("chapitre_id", ch.id)) : [];
      if (!annule) { setChapitre(ch); setExistantes(ls); }
    })().catch((e) => window.alert(msg(e)));
    return () => { annule = true; };
  }, [classe, matiere]);
  const ouvrirLecon = async (titre: string, ordre: number) => {
    setOccupe(titre);
    try {
      let ch = chapitre;
      if (!ch) {
        const { data, error } = await db.from("cours_chapitres").insert({ classe, matiere, titre: CHAPITRE_PROGRAMME, ordre: 0, publie: true }).select().single();
        if (error) throw error; ch = data as Chapitre; setChapitre(ch);
      }
      let l = existantes?.find((x) => x.titre === titre);
      if (!l) {
        const { data, error } = await db.from("cours_lecons").insert({ chapitre_id: ch.id, titre, ordre, publie: true }).select().single();
        if (error) throw error; l = data as LeconCours;
      }
      ouvrir(ch, l);
    } catch (e) { window.alert(msg(e)); } finally { setOccupe(null); }
  };
  if (!existantes) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (!lecons.length) return <p className="text-sm text-muted-foreground">Aucune leçon dans le programme de cette matière.</p>;
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Touche une leçon, puis colle son contenu. Elle est publiée automatiquement pour les élèves.</p>
      {lecons.map((l, i) => {
        const deja = existantes.some((x) => x.titre === l.titre);
        return (
          <button key={l.id} disabled={occupe !== null} onClick={() => void ouvrirLecon(l.titre, i)} className="feature-card flex w-full items-center justify-between gap-2 text-left">
            <span className="min-w-0 flex-1 text-sm font-semibold">{i + 1}. {l.titre}</span>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${deja ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{occupe === l.titre ? "…" : deja ? "Créée" : "À remplir"}</span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
        );
      })}
    </div>
  );
}

/* ---------- chapitres ---------- */
function VueChapitres({ classe, matiere, ouvrir }: { classe: string; matiere: string; ouvrir: (c: Chapitre) => void }) {
  const { items, erreur, recharger } = useListe<Chapitre>(() => lireTable("cours_chapitres", (q) => q.eq("classe", classe).eq("matiere", matiere)), `${classe}/${matiere}`);
  const agir = async (fn: () => Promise<unknown>) => { try { await fn(); await recharger(); } catch (e) { window.alert(msg(e)); } };
  if (erreur) return <Erreur texte={erreur} />;
  if (!items) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-muted-foreground">Aucun chapitre pour cette matière.</p>}
      {items.map((c, i) => (
        <Ligne key={c.id} titre={`${i + 1}. ${c.titre}`} publie={c.publie} haut={i > 0} bas={i < items.length - 1}
          onOuvrir={() => ouvrir(c)}
          onPublier={() => void agir(async () => { const { error } = await db.from("cours_chapitres").update({ publie: !c.publie }).eq("id", c.id); if (error) throw error; })}
          onHaut={() => void agir(() => deplacer("cours_chapitres", items, i, -1))}
          onBas={() => void agir(() => deplacer("cours_chapitres", items, i, 1))}
          onRenommer={() => { const n = window.prompt("Nouveau titre du chapitre :", c.titre); if (n && n.trim()) void agir(async () => { const { error } = await db.from("cours_chapitres").update({ titre: n.trim() }).eq("id", c.id); if (error) throw error; }); }}
          onSupprimer={() => { if (window.confirm(`Supprimer le chapitre « ${c.titre} » avec toutes ses leçons et leurs fichiers ?`)) void agir(() => supprimerChapitre(c.id)); }} />
      ))}
      <FormAjout titre="Ajouter un chapitre" placeholder="Titre du chapitre"
        onAjouter={async (t) => { const { error } = await db.from("cours_chapitres").insert({ classe, matiere, titre: t, ordre: prochainOrdre(items) }); if (error) throw error; await recharger(); }} />
    </div>
  );
}

/** Supprime un chapitre ET les fichiers de ses leçons dans le stockage. */
async function supprimerChapitre(id: string) {
  const { data: ls } = await db.from("cours_lecons").select("id").eq("chapitre_id", id);
  for (const l of (ls ?? []) as { id: string }[]) await viderFichiersLecon(l.id);
  const { error } = await db.from("cours_chapitres").delete().eq("id", id);
  if (error) throw error;
}
async function viderFichiersLecon(leconId: string) {
  const { data } = await db.from("cours_ressources").select("chemin, contenu").eq("lecon_id", leconId);
  for (const r of (data ?? []) as { chemin: string | null; contenu: string | null }[]) await viderFichiersRessource(r);
}
async function viderFichiersRessource(r: { chemin: string | null; contenu: string | null }) {
  if (r.chemin) await supprimerFichier(r.chemin);
  for (const c of cheminsInseres(r.contenu ?? "")) await supprimerFichier(c);
}

/* ---------- leçons ---------- */
function VueLecons({ chapitre, ouvrir }: { chapitre: Chapitre; ouvrir: (l: LeconCours) => void }) {
  const { items, erreur, recharger } = useListe<LeconCours>(() => lireTable("cours_lecons", (q) => q.eq("chapitre_id", chapitre.id)), chapitre.id);
  const agir = async (fn: () => Promise<unknown>) => { try { await fn(); await recharger(); } catch (e) { window.alert(msg(e)); } };
  if (erreur) return <Erreur texte={erreur} />;
  if (!items) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="space-y-3">
      {!chapitre.publie && <p className="text-xs text-muted-foreground">Ce chapitre est un brouillon : ses leçons restent invisibles tant qu'il n'est pas publié.</p>}
      {items.length === 0 && <p className="text-sm text-muted-foreground">Aucune leçon dans ce chapitre.</p>}
      {items.map((l, i) => (
        <Ligne key={l.id} titre={`${i + 1}. ${l.titre}`} publie={l.publie} haut={i > 0} bas={i < items.length - 1}
          onOuvrir={() => ouvrir(l)}
          onPublier={() => void agir(async () => { const { error } = await db.from("cours_lecons").update({ publie: !l.publie }).eq("id", l.id); if (error) throw error; })}
          onHaut={() => void agir(() => deplacer("cours_lecons", items, i, -1))}
          onBas={() => void agir(() => deplacer("cours_lecons", items, i, 1))}
          onRenommer={() => { const n = window.prompt("Nouveau titre de la leçon :", l.titre); if (n && n.trim()) void agir(async () => { const { error } = await db.from("cours_lecons").update({ titre: n.trim() }).eq("id", l.id); if (error) throw error; }); }}
          onSupprimer={() => { if (window.confirm(`Supprimer la leçon « ${l.titre} » avec ses fichiers ?`)) void agir(async () => { await viderFichiersLecon(l.id); const { error } = await db.from("cours_lecons").delete().eq("id", l.id); if (error) throw error; }); }} />
      ))}
      <FormAjout titre="Ajouter une leçon" placeholder="Titre de la leçon"
        onAjouter={async (t) => { const { error } = await db.from("cours_lecons").insert({ chapitre_id: chapitre.id, titre: t, ordre: prochainOrdre(items) }); if (error) throw error; await recharger(); }} />
    </div>
  );
}

/* ---------- ressources d'une leçon ---------- */
const TYPES: { id: TypeRessource; label: string; icon: typeof Video }[] = [
  { id: "video", label: "Vidéo", icon: Video },
  { id: "pdf", label: "PDF", icon: FileText },
  { id: "image", label: "Photos", icon: ImageIcon },
  { id: "texte", label: "Texte", icon: Type },
];
const ETIQUETTE: Record<TypeRessource, string> = { video: "Vidéo", pdf: "PDF", image: "Photo", texte: "Texte" };

function Lecteurs({ leconId }: { leconId: string }) {
  const [n, setN] = useState<number | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    db.from("cours_vues").select("user_id", { count: "exact", head: true }).eq("lecon_id", leconId)
      .then(({ count, error }) => { if (error) setErr(true); else setN(count ?? 0); });
  }, [leconId]);
  return (
    <div className="card-soft flex items-center justify-between">
      <span className="flex items-center gap-2 text-sm font-semibold"><Eye className="h-4 w-4 text-primary" /> Élèves ayant lu ce cours</span>
      <span className="font-display text-xl font-bold text-primary">{err ? "—" : n ?? "…"}</span>
    </div>
  );
}

function EditRessource({ r, onFini }: { r: Ressource; onFini: () => Promise<void> }) {
  const [titre, setTitre] = useState(r.titre ?? "");
  const separe = r.type === "video" ? separerChapitresVideo(r.contenu) : null;
  const [contenu, setContenu] = useState(separe ? separe.description : r.contenu ?? "");
  const [chapitres, setChapitres] = useState(separe ? separe.texteChapitres : "");
  const [url, setUrl] = useState(r.url ?? "");
  const [err, setErr] = useState(""); const [occupe, setOccupe] = useState(false);
  const enregistrer = async () => {
    setErr("");
    if (r.type === "texte" && !contenu.trim()) return setErr("Le texte ne peut pas être vide.");
    if (r.url && !lireLienVideo(url)) return setErr("Lien vidéo non reconnu.");
    let contenuFinal: string | null = r.type === "texte" ? contenu : contenu.trim() || null;
    if (r.type === "video") {
      const a = assemblerChapitresVideo(contenu, chapitres);
      if (a.erreur) return setErr(a.erreur);
      contenuFinal = a.contenu;
    }
    setOccupe(true);
    const maj: Record<string, unknown> = { titre: titre.trim(), contenu: contenuFinal };
    if (r.url) maj["url"] = url.trim();
    const { error } = await db.from("cours_ressources").update(maj).eq("id", r.id);
    setOccupe(false);
    if (error) return setErr(msg(error));
    await onFini();
  };
  return (
    <div className="card-soft space-y-2">
      <p className="text-sm font-semibold">Modifier ce contenu</p>
      <input className="input" placeholder="Titre" value={titre} onChange={(e) => setTitre(e.target.value)} />
      {r.url && <input className="input" placeholder="Lien de la vidéo" value={url} onChange={(e) => setUrl(e.target.value)} />}
      <textarea className={`input ${r.type === "texte" ? "min-h-60" : "min-h-24"}`} placeholder={r.type === "texte" ? "Texte du cours" : "Description (facultatif)"} value={contenu} onChange={(e) => setContenu(e.target.value)} />
      {r.type === "texte" && <p className="text-xs text-muted-foreground">Les illustrations apparaissent sous la forme [photo: …] ou [video: …] : tu peux les déplacer ou les supprimer dans le texte.</p>}
      {r.type === "video" && (
        <>
          <textarea className="input min-h-24" placeholder={"Chapitres de la vidéo (facultatif), un par ligne :\n00:00 Introduction\n02:15 Les équations"} value={chapitres} onChange={(e) => setChapitres(e.target.value)} />
          <p className="text-xs text-muted-foreground">Chaque ligne : le moment de la vidéo (minutes:secondes) puis le titre du chapitre. L'élève touche un chapitre pour y aller directement.</p>
        </>
      )}
      {err && <p className="text-sm text-destructive">{err}</p>}
      <div className="flex gap-2">
        <button onClick={() => void enregistrer()} disabled={occupe} className="btn-primary flex-1">{occupe ? "Enregistrement…" : "Enregistrer"}</button>
        <button onClick={() => void onFini()} className="btn-ghost">Annuler</button>
      </div>
    </div>
  );
}

function VueRessources({ lecon, classe, matiere }: { lecon: LeconCours; classe: string; matiere: string }) {
  const [edition, setEdition] = useState<string | null>(null);
  const { items, erreur, recharger } = useListe<Ressource>(() => lireTable("cours_ressources", (q) => q.eq("lecon_id", lecon.id)), lecon.id);
  const agir = async (fn: () => Promise<unknown>) => { try { await fn(); await recharger(); } catch (e) { window.alert(msg(e)); } };
  if (erreur) return <Erreur texte={erreur} />;
  if (!items) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="space-y-3">
      <Lecteurs leconId={lecon.id} />
      <Link to="/cours" search={{ classe, matiere, lecon: lecon.id }} className="btn-ghost w-full"><Eye className="h-4 w-4" /> Voir comme un élève</Link>
      {items.length === 0 && <p className="text-sm text-muted-foreground">Aucun contenu dans cette leçon. Ajoute une vidéo, un PDF, des photos ou du texte ci-dessous.</p>}
      {items.map((r, i) => (
        <div key={r.id} className="space-y-2">
        <div className="feature-card flex items-center gap-2">
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-bold">{ETIQUETTE[r.type]}</span>
          <span className="min-w-0 flex-1 truncate text-sm">{r.titre || (r.type === "texte" ? (r.contenu ?? "").slice(0, 40) : r.url ?? r.chemin?.split("/").pop() ?? "—")}</span>
          <button aria-label="Monter" disabled={i === 0} onClick={() => void agir(() => deplacer("cours_ressources", items, i, -1))} className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
          <button aria-label="Descendre" disabled={i === items.length - 1} onClick={() => void agir(() => deplacer("cours_ressources", items, i, 1))} className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
          <button aria-label="Modifier" onClick={() => setEdition(edition === r.id ? null : r.id)} className="rounded-lg p-2 hover:bg-muted"><Pencil className="h-4 w-4" /></button>
          <button aria-label="Supprimer" onClick={() => { if (window.confirm("Supprimer ce contenu ?")) void agir(async () => { await viderFichiersRessource(r); const { error } = await db.from("cours_ressources").delete().eq("id", r.id); if (error) throw error; }); }} className="rounded-lg p-2 text-destructive hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
        </div>
        {edition === r.id && <EditRessource r={r} onFini={async () => { setEdition(null); await recharger(); }} />}
        </div>
      ))}
      <FormRessource leconId={lecon.id} ordreDepart={prochainOrdre(items)} onFini={recharger} />
    </div>
  );
}

function FormRessource({ leconId, ordreDepart, onFini }: { leconId: string; ordreDepart: number; onFini: () => Promise<void> }) {
  const [type, setType] = useState<TypeRessource>("video");
  const [titre, setTitre] = useState(""); const [lien, setLien] = useState(""); const [texte, setTexte] = useState("");
  const [fichiers, setFichiers] = useState<File[]>([]); const [cleInput, setCleInput] = useState(0);
  const [etat, setEtat] = useState(""); const [err, setErr] = useState(""); const [occupe, setOccupe] = useState(false);
  const [description, setDescription] = useState("");
  const [chapitres, setChapitres] = useState("");
  const zone = useRef<HTMLTextAreaElement>(null);
  const choixMedia = useRef<HTMLInputElement>(null);
  const [genreMedia, setGenreMedia] = useState<"photo" | "video">("photo");

  /** Insère une ligne [photo: …] ou [video: …] à l'endroit du curseur. */
  const inserer = (balise: string) => {
    const el = zone.current; const pos = el ? el.selectionStart : texte.length;
    const avant = texte.slice(0, pos); const apres = texte.slice(pos);
    const ligne = `${avant && !avant.endsWith("\n") ? "\n" : ""}${balise}\n`;
    setTexte(avant + ligne + apres);
    requestAnimationFrame(() => { if (el) { el.focus(); const p = pos + ligne.length; el.setSelectionRange(p, p); } });
  };
  const insererFichier = async (f: File | undefined) => {
    if (!f) return;
    setErr(""); setOccupe(true); setEtat("Envoi de l'illustration…");
    try {
      let corps: Blob = f; let nom = f.name;
      if (genreMedia === "photo") { const r = await reduirePhoto(f); corps = r.blob; nom = `illustration.${r.ext}`; }
      const chemin = await envoyerFichier(leconId, corps, nom);
      const legende = window.prompt("Légende (facultatif) :", "") ?? "";
      inserer(`[${genreMedia}: ${chemin}${legende.trim() ? ` | ${legende.trim()}` : ""}]`);
      setEtat("✅ Illustration insérée dans le texte.");
    } catch (e) { setErr(msg(e)); setEtat(""); } finally { setOccupe(false); if (choixMedia.current) choixMedia.current.value = ""; }
  };
  const insererLienVideo = () => {
    const l = window.prompt("Lien de la vidéo (YouTube, Vimeo ou .mp4) :", "");
    if (!l) return;
    if (!lireLienVideo(l)) return setErr("Lien non reconnu. Colle un lien YouTube, Vimeo ou un fichier .mp4.");
    const legende = window.prompt("Légende (facultatif) :", "") ?? "";
    inserer(`[video: ${l.trim()}${legende.trim() ? ` | ${legende.trim()}` : ""}]`);
  };

  const choisirType = (t: TypeRessource) => { setType(t); setErr(""); setDescription(""); setChapitres(""); setEtat(""); setFichiers([]); setCleInput((k) => k + 1); };
  const accept = type === "pdf" ? "application/pdf" : type === "image" ? "image/*" : "video/*";

  const ajouter = async () => {
    setErr(""); setEtat("");
    const envoyes: string[] = []; // fichiers déjà envoyés, à retirer si une étape échoue
    let descriptionFinale: string | null = description.trim() || null;
    if (type === "video") {
      const a = assemblerChapitresVideo(description, chapitres);
      if (a.erreur) return setErr(a.erreur);
      descriptionFinale = a.contenu;
    }
    try {
      if (type === "texte") {
        if (!texte.trim()) return setErr("Écris le texte du cours.");
        const { error } = await db.from("cours_ressources").insert({ lecon_id: leconId, type, titre: titre.trim(), contenu: texte, ordre: ordreDepart });
        if (error) throw error;
      } else if (type === "video" && !fichiers.length) {
        if (!lireLienVideo(lien)) return setErr("Lien non reconnu. Colle un lien YouTube, Vimeo ou un fichier .mp4.");
        const { error } = await db.from("cours_ressources").insert({ lecon_id: leconId, type, titre: titre.trim(), url: lien.trim(), contenu: descriptionFinale, ordre: ordreDepart });
        if (error) throw error;
      } else {
        if (!fichiers.length) return setErr(type === "video" ? "Colle un lien ou choisis un fichier vidéo." : "Choisis au moins un fichier.");
        setOccupe(true);
        let ordre = ordreDepart;
        for (let i = 0; i < fichiers.length; i++) {
          const f = fichiers[i]; if (!f) continue;
          if (f.size > TAILLE_MAX && type !== "image") throw new Error(`« ${f.name} » dépasse 50 Mo.`);
          setEtat(`Envoi ${i + 1} / ${fichiers.length}…`);
          let corps: Blob = f; let nom = f.name;
          if (type === "image") { const r = await reduirePhoto(f); corps = r.blob; nom = `page.${r.ext}`; }
          const chemin = await envoyerFichier(leconId, corps, nom);
          envoyes.push(chemin);
          const nomAffiche = titre.trim() ? (fichiers.length > 1 ? `${titre.trim()} ${i + 1}` : titre.trim()) : type === "image" ? `Page ${i + 1}` : f.name.replace(/\.[^.]+$/, "");
          const { error } = await db.from("cours_ressources").insert({ lecon_id: leconId, type, titre: nomAffiche, chemin, contenu: i === 0 ? descriptionFinale : null, ordre: ordre++ });
          if (error) throw error;
          envoyes.pop(); // enregistré avec succès : on ne le supprime plus
        }
      }
      setTitre(""); setLien(""); setTexte(""); setDescription(""); setChapitres(""); setFichiers([]); setCleInput((k) => k + 1); setEtat("✅ Ajouté.");
      await onFini();
    } catch (e) {
      for (const c of envoyes) await supprimerFichier(c);
      setErr(msg(e)); setEtat("");
    } finally { setOccupe(false); }
  };

  return (
    <div className="card-soft space-y-3">
      <p className="text-sm font-semibold">Ajouter du contenu à cette leçon</p>
      <div className="grid grid-cols-4 gap-2">
        {TYPES.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => choisirType(id)} className={`pill flex flex-col items-center gap-1 !px-1 !py-2 text-xs ${type === id ? "pill-on" : ""}`}><Icon className="h-4 w-4" />{label}</button>
        ))}
      </div>
      <input className="input" placeholder={type === "image" ? "Titre (facultatif, ex. Cours manuscrit)" : "Titre (facultatif)"} value={titre} onChange={(e) => setTitre(e.target.value)} />
      {type === "video" && (
        <>
          <input className="input" placeholder="Lien YouTube, Vimeo ou .mp4" value={lien} onChange={(e) => setLien(e.target.value)} disabled={fichiers.length > 0} />
          <p className="text-center text-xs text-muted-foreground">— ou envoyer un fichier vidéo (50 Mo maximum) —</p>
        </>
      )}
      {type === "texte" ? (
        <>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={occupe} onClick={() => { setGenreMedia("photo"); choixMedia.current?.setAttribute("accept", "image/*"); choixMedia.current?.click(); }} className="pill flex items-center gap-1 text-xs"><ImageIcon className="h-3.5 w-3.5" /> Insérer une photo</button>
            <button type="button" disabled={occupe} onClick={() => { setGenreMedia("video"); choixMedia.current?.setAttribute("accept", "video/*"); choixMedia.current?.click(); }} className="pill flex items-center gap-1 text-xs"><Video className="h-3.5 w-3.5" /> Insérer une vidéo (fichier)</button>
            <button type="button" disabled={occupe} onClick={insererLienVideo} className="pill flex items-center gap-1 text-xs"><Video className="h-3.5 w-3.5" /> Insérer une vidéo (lien)</button>
            <input ref={choixMedia} type="file" className="hidden" onChange={(e) => void insererFichier(e.target.files?.[0])} />
          </div>
          <textarea ref={zone} className="input min-h-40" placeholder={"# Grand titre\n## Sous-titre\n- une puce\n\nUn paragraphe de cours…"} value={texte} onChange={(e) => setTexte(e.target.value)} />
          <p className="text-xs text-muted-foreground"># titre · ## sous-titre · - puce · ligne vide = nouveau paragraphe. Place le curseur où tu veux l'illustration, puis touche « Insérer » : elle apparaîtra à cet endroit pour l'élève.</p>
        </>
      ) : (
        <input key={cleInput} type="file" accept={accept} multiple={type === "image"} className="input" onChange={(e) => setFichiers(Array.from(e.target.files ?? []))} />
      )}
      {type !== "texte" && (
        <textarea className="input min-h-24" value={description} onChange={(e) => setDescription(e.target.value)}
          placeholder={type === "pdf" ? "Description du PDF (facultatif) : ce qu'il contient, comment l'utiliser…" : type === "video" ? "Description de la vidéo (facultatif) : ce que l'élève va apprendre…" : "Texte accompagnant les photos (facultatif) : explications, résumé…"} />
      )}
      {type === "video" && (
        <>
          <textarea className="input min-h-24" value={chapitres} onChange={(e) => setChapitres(e.target.value)} placeholder={"Chapitres de la vidéo (facultatif), un par ligne :\n00:00 Introduction\n02:15 Les équations\n07:40 Exercice type"} />
          <p className="text-xs text-muted-foreground">Chaque ligne : le moment de la vidéo (minutes:secondes) puis le titre du chapitre. Tu peux recopier les chapitres de la description YouTube. L'élève touche un chapitre pour y aller directement.</p>
        </>
      )}
      {type === "image" && <p className="text-xs text-muted-foreground">Tu peux choisir plusieurs photos : une page par photo, dans l'ordre choisi. Elles sont réduites automatiquement pour charger vite.</p>}
      {err && <p className="text-sm text-destructive">{err}</p>}
      {etat && <p className="text-sm text-primary">{etat}</p>}
      <button onClick={() => void ajouter()} disabled={occupe} className="btn-primary w-full">{occupe ? "Envoi en cours…" : "Ajouter"}</button>
    </div>
  );
}
