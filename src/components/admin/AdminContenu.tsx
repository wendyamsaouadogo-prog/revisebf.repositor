import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ChevronRight, Download, Pencil, Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { CLASSES_INTEGREES } from "@/data/curriculum";
import type { LeconRow, MatiereRow, QuestionRow } from "@/lib/contenu";
import { compter, importerContenu, msg, slugUnique, slugifier, viderContenu } from "@/lib/admin";

/* ---------- petits outils ---------- */
function useListe<T>(chercher: () => Promise<T[]>, cle: string) {
  const [items, setItems] = useState<T[] | null>(null);
  const [erreur, setErreur] = useState("");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recharger = useCallback(async () => { try { setErreur(""); setItems(await chercher()); } catch (e) { setErreur(msg(e)); } }, [cle]);
  useEffect(() => { setItems(null); void recharger(); }, [recharger]);
  return { items, erreur, recharger };
}
async function lire<T>(table: string, filtre: (q: any) => any): Promise<T[]> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, error } = await filtre(db.from(table).select("*")).order("ordre").order("id");
  if (error) throw error;
  return (data ?? []) as T[];
}
const prochainOrdre = (l: { ordre: number }[]) => l.reduce((m, x) => Math.max(m, x.ordre), -1) + 1;
const Erreur = ({ texte }: { texte: string }) => <p className="card-soft text-sm text-destructive">{texte}</p>;

/* ---------- écran principal ---------- */
export function AdminContenu() {
  const [nb, setNb] = useState<number | null>(null);
  const [erreur, setErreur] = useState("");
  const charger = useCallback(async () => {
    try { setErreur(""); setNb(await compter("matieres")); } catch (e) { setErreur(msg(e)); }
  }, []);
  useEffect(() => { void charger(); }, [charger]);
  if (erreur) return <Erreur texte={`${erreur} — vérifie que supabase-setup-v2.sql a bien été exécuté.`} />;
  if (nb === null) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (nb === 0) return <CarteImport onFini={charger} />;
  return <Navigateur onVide={charger} />;
}

/* ---------- import du contenu intégré ---------- */
function CarteImport({ onFini }: { onFini: () => Promise<void> }) {
  const total = CLASSES_INTEGREES.reduce((n, c) => n + c.matieres.reduce((k, m) => k + m.questions.length, 0), 0);
  const [etat, setEtat] = useState<{ fait: number; total: number } | null>(null);
  const [err, setErr] = useState("");
  const lancer = async () => {
    setErr(""); setEtat({ fait: 0, total: 1 });
    try { await importerContenu(CLASSES_INTEGREES, (fait, t) => setEtat({ fait, total: t })); await onFini(); }
    catch (e) { setErr(msg(e)); setEtat(null); }
  };
  const recommencer = async () => {
    if (!window.confirm("Vider toute la base de contenu ? Cette action est définitive.")) return;
    try { await viderContenu(); setErr(""); } catch (e) { setErr(msg(e)); }
  };
  return (
    <div className="card-soft space-y-3 text-sm">
      <p className="font-display text-base font-bold">La base de contenu est vide</p>
      <p className="text-muted-foreground">Pour l'instant l'application utilise les {total.toLocaleString("fr-FR")} questions intégrées à son code. Importe-les une seule fois dans la base : tu pourras ensuite ajouter, corriger et supprimer matières, leçons et questions ici, sans toucher au code.</p>
      {etat ? (
        <div>
          <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${Math.round((etat.fait / etat.total) * 100)}%` }} /></div>
          <p className="mt-1 text-xs text-muted-foreground">Import en cours : {etat.fait.toLocaleString("fr-FR")} / {etat.total.toLocaleString("fr-FR")} — ne ferme pas la page.</p>
        </div>
      ) : (
        <button onClick={() => void lancer()} className="btn-primary w-full"><Download className="h-4 w-4" /> Importer le contenu intégré</button>
      )}
      {err && (
        <div className="space-y-2">
          <p className="text-destructive">{err}</p>
          <button onClick={() => void recommencer()} className="btn-ghost w-full">Vider la base de contenu puis recommencer</button>
        </div>
      )}
    </div>
  );
}

/* ---------- navigation classes → matières → leçons → questions ---------- */
type Vue =
  | { n: "classes" }
  | { n: "matieres"; classe: string; nomClasse: string }
  | { n: "lecons"; classe: string; nomClasse: string; matiere: MatiereRow }
  | { n: "questions"; classe: string; nomClasse: string; matiere: MatiereRow; lecon: LeconRow };

function Navigateur({ onVide }: { onVide: () => Promise<void> }) {
  const [vue, setVue] = useState<Vue>({ n: "classes" });
  const retour = () => {
    if (vue.n === "matieres") setVue({ n: "classes" });
    else if (vue.n === "lecons") setVue({ n: "matieres", classe: vue.classe, nomClasse: vue.nomClasse });
    else if (vue.n === "questions") setVue({ n: "lecons", classe: vue.classe, nomClasse: vue.nomClasse, matiere: vue.matiere });
  };
  const chemin = vue.n === "classes" ? "Classes" : vue.n === "matieres" ? vue.nomClasse
    : vue.n === "lecons" ? `${vue.nomClasse} › ${vue.matiere.nom}` : `${vue.nomClasse} › ${vue.matiere.nom} › ${vue.lecon.titre}`;
  const vider = async () => {
    if (window.prompt("Cela supprime TOUTES les matières, leçons et questions de la base.\nTape SUPPRIMER pour confirmer :") !== "SUPPRIMER") return;
    try { await viderContenu(); await onVide(); } catch (e) { window.alert(msg(e)); }
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {vue.n !== "classes" && <button onClick={retour} aria-label="Retour" className="pill !px-3"><ArrowLeft className="h-4 w-4" /></button>}
        <p className="min-w-0 truncate text-sm font-semibold">{chemin}</p>
      </div>
      {vue.n === "classes" && (
        <>
          <div className="space-y-2">
            {CLASSES_INTEGREES.map((c) => (
              <button key={c.id} onClick={() => setVue({ n: "matieres", classe: c.id, nomClasse: c.nom })} className="feature-card flex w-full items-center justify-between text-left">
                <span><span className="font-semibold">{c.nom}</span><span className="ml-2 text-xs text-muted-foreground">{c.cycle}</span></span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </div>
          <button onClick={() => void vider()} className="mt-4 w-full rounded-xl border border-destructive/40 px-4 py-2.5 text-xs font-semibold text-destructive">Vider toute la base de contenu</button>
        </>
      )}
      {vue.n === "matieres" && <VueMatieres classe={vue.classe} ouvrir={(matiere) => setVue({ ...vue, n: "lecons", matiere })} />}
      {vue.n === "lecons" && <VueLecons matiere={vue.matiere} ouvrir={(lecon) => setVue({ ...vue, n: "questions", lecon })} />}
      {vue.n === "questions" && <VueQuestions lecon={vue.lecon} />}
    </div>
  );
}

/* ---------- matières ---------- */
function VueMatieres({ classe, ouvrir }: { classe: string; ouvrir: (m: MatiereRow) => void }) {
  const { items, erreur, recharger } = useListe<MatiereRow>(() => lire("matieres", (q) => q.eq("classe", classe)), classe);
  const [nom, setNom] = useState(""); const [emoji, setEmoji] = useState("📘"); const [occupe, setOccupe] = useState(false);
  const ajouter = async () => {
    if (!nom.trim() || !items) return;
    setOccupe(true);
    const slug = slugUnique(slugifier(nom), items.map((m) => m.slug));
    const { error } = await db.from("matieres").insert({ classe, slug, nom: nom.trim(), emoji: emoji.trim() || "📘", ordre: prochainOrdre(items) });
    setOccupe(false);
    if (error) return window.alert(msg(error));
    setNom(""); await recharger();
  };
  const renommer = async (m: MatiereRow) => {
    const n = window.prompt("Nouveau nom de la matière :", m.nom);
    if (!n || !n.trim()) return;
    const { error } = await db.from("matieres").update({ nom: n.trim() }).eq("id", m.id);
    if (error) return window.alert(msg(error));
    await recharger();
  };
  const supprimer = async (m: MatiereRow) => {
    if (!window.confirm(`Supprimer « ${m.nom} » avec toutes ses leçons et ses questions ?`)) return;
    const { error } = await db.from("matieres").delete().eq("id", m.id);
    if (error) return window.alert(msg(error));
    await recharger();
  };
  if (erreur) return <Erreur texte={erreur} />;
  if (!items) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-muted-foreground">Aucune matière dans cette classe.</p>}
      {items.map((m) => (
        <div key={m.id} className="feature-card flex items-center gap-2">
          <button onClick={() => ouvrir(m)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
            <span className="text-xl">{m.emoji}</span><span className="truncate font-semibold">{m.nom}</span><ChevronRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
          <button aria-label="Renommer" onClick={() => void renommer(m)} className="rounded-lg p-2 hover:bg-muted"><Pencil className="h-4 w-4" /></button>
          <button aria-label="Supprimer" onClick={() => void supprimer(m)} className="rounded-lg p-2 text-destructive hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
        </div>
      ))}
      <div className="card-soft space-y-2">
        <p className="text-sm font-semibold">Ajouter une matière</p>
        <div className="flex gap-2">
          <input className="input !w-16 text-center" value={emoji} onChange={(e) => setEmoji(e.target.value)} aria-label="Emoji" />
          <input className="input" placeholder="Nom de la matière" value={nom} onChange={(e) => setNom(e.target.value)} />
        </div>
        <button onClick={() => void ajouter()} disabled={occupe || !nom.trim()} className="btn-primary w-full"><Plus className="h-4 w-4" /> Ajouter</button>
      </div>
    </div>
  );
}

/* ---------- leçons ---------- */
function VueLecons({ matiere, ouvrir }: { matiere: MatiereRow; ouvrir: (l: LeconRow) => void }) {
  const { items, erreur, recharger } = useListe<LeconRow>(() => lire("lecons", (q) => q.eq("matiere_id", matiere.id)), matiere.id);
  const [titre, setTitre] = useState(""); const [occupe, setOccupe] = useState(false);
  const ajouter = async () => {
    if (!titre.trim() || !items) return;
    setOccupe(true);
    const slug = slugUnique(slugifier(titre), items.map((l) => l.slug));
    const { error } = await db.from("lecons").insert({ matiere_id: matiere.id, slug, titre: titre.trim(), ordre: prochainOrdre(items) });
    setOccupe(false);
    if (error) return window.alert(msg(error));
    setTitre(""); await recharger();
  };
  const renommer = async (l: LeconRow) => {
    const n = window.prompt("Nouveau titre de la leçon :", l.titre);
    if (!n || !n.trim()) return;
    const { error } = await db.from("lecons").update({ titre: n.trim() }).eq("id", l.id);
    if (error) return window.alert(msg(error));
    await recharger();
  };
  const supprimer = async (l: LeconRow) => {
    if (!window.confirm(`Supprimer la leçon « ${l.titre} » avec toutes ses questions ?`)) return;
    const { error } = await db.from("lecons").delete().eq("id", l.id);
    if (error) return window.alert(msg(error));
    await recharger();
  };
  if (erreur) return <Erreur texte={erreur} />;
  if (!items) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-muted-foreground">Aucune leçon dans cette matière.</p>}
      {items.map((l, i) => (
        <div key={l.id} className="feature-card flex items-center gap-2">
          <button onClick={() => ouvrir(l)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
            <span className="text-xs font-semibold text-muted-foreground">{i + 1}.</span><span className="truncate text-sm font-semibold">{l.titre}</span><ChevronRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
          <button aria-label="Renommer" onClick={() => void renommer(l)} className="rounded-lg p-2 hover:bg-muted"><Pencil className="h-4 w-4" /></button>
          <button aria-label="Supprimer" onClick={() => void supprimer(l)} className="rounded-lg p-2 text-destructive hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
        </div>
      ))}
      <div className="card-soft space-y-2">
        <p className="text-sm font-semibold">Ajouter une leçon</p>
        <input className="input" placeholder="Titre de la leçon" value={titre} onChange={(e) => setTitre(e.target.value)} />
        <button onClick={() => void ajouter()} disabled={occupe || !titre.trim()} className="btn-primary w-full"><Plus className="h-4 w-4" /> Ajouter</button>
      </div>
    </div>
  );
}

/* ---------- questions ---------- */
function VueQuestions({ lecon }: { lecon: LeconRow }) {
  const { items, erreur, recharger } = useListe<QuestionRow>(() => lire("questions", (q) => q.eq("lecon_id", lecon.id)), lecon.id);
  const [edition, setEdition] = useState<string | null>(null); // id de la question, ou "nouveau"
  const supprimer = async (q: QuestionRow) => {
    if (!window.confirm("Supprimer cette question ?")) return;
    const { error } = await db.from("questions").delete().eq("id", q.id);
    if (error) return window.alert(msg(error));
    await recharger();
  };
  const fini = async () => { setEdition(null); await recharger(); };
  if (erreur) return <Erreur texte={erreur} />;
  if (!items) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">{items.length} question{items.length > 1 ? "s" : ""}</p>
      {edition === "nouveau" ? (
        <FormQuestion leconId={lecon.id} ordre={prochainOrdre(items)} onFini={fini} onAnnuler={() => setEdition(null)} />
      ) : (
        <button onClick={() => setEdition("nouveau")} className="btn-primary w-full"><Plus className="h-4 w-4" /> Ajouter une question</button>
      )}
      {items.map((q, i) => edition === q.id ? (
        <FormQuestion key={q.id} leconId={lecon.id} ordre={q.ordre} initial={q} onFini={fini} onAnnuler={() => setEdition(null)} />
      ) : (
        <div key={q.id} className="feature-card space-y-1.5">
          <div className="flex items-start gap-2">
            <span className="mt-0.5 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-bold">{q.type === "qcm" ? "QCM" : "V/F"}</span>
            <p className="flex-1 text-sm font-medium"><span className="text-muted-foreground">{i + 1}. </span>{q.enonce}</p>
          </div>
          <p className="text-xs text-primary">
            ✔ {q.type === "qcm" ? (q.choix?.[q.bonne ?? -1] ?? "—") : q.vrai ? "Vrai" : "Faux"}
          </p>
          <div className="flex gap-2 pt-1">
            <button onClick={() => setEdition(q.id)} className="pill !px-3 !py-1.5 text-xs"><Pencil className="mr-1 inline h-3 w-3" />Modifier</button>
            <button onClick={() => void supprimer(q)} className="pill !px-3 !py-1.5 text-xs text-destructive"><Trash2 className="mr-1 inline h-3 w-3" />Supprimer</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function FormQuestion({ leconId, ordre, initial, onFini, onAnnuler }: {
  leconId: string; ordre: number; initial?: QuestionRow; onFini: () => Promise<void>; onAnnuler: () => void;
}) {
  const [type, setType] = useState<"qcm" | "vf">(initial?.type ?? "qcm");
  const [enonce, setEnonce] = useState(initial?.enonce ?? "");
  const [options, setOptions] = useState<string[]>(initial?.choix?.length ? initial.choix : ["", "", "", ""]);
  const [bonne, setBonne] = useState(initial?.bonne ?? 0);
  const [vrai, setVrai] = useState(initial?.vrai ?? true);
  const [explication, setExplication] = useState(initial?.explication ?? "");
  const [err, setErr] = useState(""); const [occupe, setOccupe] = useState(false);

  const enregistrer = async () => {
    setErr("");
    if (!enonce.trim()) return setErr("Écris la question.");
    let choix: string[] | null = null; let bonneFinale: number | null = null;
    if (type === "qcm") {
      const garde = options.map((o, i) => ({ o: o.trim(), i })).filter((x) => x.o);
      if (garde.length < 2) return setErr("Un QCM a besoin d'au moins 2 réponses remplies.");
      const pos = garde.findIndex((x) => x.i === bonne);
      if (pos < 0) return setErr("La bonne réponse doit être l'une des réponses remplies.");
      choix = garde.map((x) => x.o); bonneFinale = pos;
    }
    const ligne = {
      lecon_id: leconId, type, enonce: enonce.trim(), choix, bonne: bonneFinale,
      vrai: type === "vf" ? vrai : null, explication: explication.trim() || null, ordre,
    };
    setOccupe(true);
    const { error } = initial
      ? await db.from("questions").update(ligne).eq("id", initial.id)
      : await db.from("questions").insert(ligne);
    setOccupe(false);
    if (error) return setErr(msg(error));
    await onFini();
  };

  return (
    <div className="card-soft space-y-3 border-primary/40">
      <p className="text-sm font-semibold">{initial ? "Modifier la question" : "Nouvelle question"}</p>
      <div className="flex gap-2">
        {(["qcm", "vf"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setType(t)} className={`pill flex-1 ${type === t ? "pill-on" : ""}`}>{t === "qcm" ? "QCM" : "Vrai / Faux"}</button>
        ))}
      </div>
      <textarea className="input min-h-20" placeholder={type === "qcm" ? "Énoncé de la question" : "Affirmation à juger vraie ou fausse"} value={enonce} onChange={(e) => setEnonce(e.target.value)} />
      {type === "qcm" ? (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Écris les réponses et coche la bonne.</p>
          {options.map((o, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="radio" name="bonne" className="h-4 w-4 accent-primary" checked={bonne === i} onChange={() => setBonne(i)} aria-label={`Bonne réponse : ${i + 1}`} />
              <input className="input" placeholder={`Réponse ${i + 1}`} value={o} onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))} />
              {options.length > 2 && (
                <button type="button" aria-label="Retirer" className="rounded-lg p-2 text-destructive hover:bg-muted"
                  onClick={() => { setOptions(options.filter((_, j) => j !== i)); setBonne(bonne === i ? 0 : bonne > i ? bonne - 1 : bonne); }}><Trash2 className="h-4 w-4" /></button>
              )}
            </div>
          ))}
          {options.length < 6 && <button type="button" onClick={() => setOptions([...options, ""])} className="pill !py-1.5 text-xs">+ Ajouter une réponse</button>}
        </div>
      ) : (
        <div className="flex gap-2">
          <button type="button" onClick={() => setVrai(true)} className={`pill flex-1 ${vrai ? "pill-on" : ""}`}>Vrai</button>
          <button type="button" onClick={() => setVrai(false)} className={`pill flex-1 ${!vrai ? "pill-on" : ""}`}>Faux</button>
        </div>
      )}
      <textarea className="input min-h-16" placeholder="Explication (facultatif)" value={explication} onChange={(e) => setExplication(e.target.value)} />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onAnnuler} className="btn-ghost flex-1">Annuler</button>
        <button type="button" onClick={() => void enregistrer()} disabled={occupe} className="btn-primary flex-1">{occupe ? "Enregistrement…" : "Enregistrer"}</button>
      </div>
    </div>
  );
}
