import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronRight, ExternalLink, Eye, FileText, Lock, Sparkles } from "lucide-react";
import { CLASSES, getClasse } from "@/data/curriculum";
import { analyserTexte } from "@/lib/cours-texte";
import { msg } from "@/lib/admin";
import { useAcces } from "@/lib/abonnement";
import {
  lienSujet, lienSujetEnCache, lireTable, nomType, prechargerLiensSujet, TYPES_SUJET,
  type FichierSujet, type Sujet,
} from "@/lib/sujets";
import { db } from "@/lib/db";
import { PorteSujets, Verrou } from "@/components/sujets/Porte";
import { BlocAbonnement } from "@/components/sujets/BlocAbonnement";

export const Route = createFileRoute("/sujets")({
  validateSearch: (s: Record<string, unknown>) => ({
    type: typeof s["type"] === "string" ? s["type"] : "",
    classe: typeof s["classe"] === "string" ? s["classe"] : "",
    matiere: typeof s["matiere"] === "string" ? s["matiere"] : "",
    sujet: typeof s["sujet"] === "string" ? s["sujet"] : "",
  }),
  head: () => ({ meta: [
    { title: "Sujets et exercices — RéviseBF" },
    { name: "description", content: "Sujets du BEPC et du Bac, exercices et corrigés pour s'entraîner." },
    { property: "og:title", content: "Sujets et exercices — RéviseBF" },
    { property: "og:description", content: "Sujets type BEPC et Bac, exercices et corrigés." },
    NOINDEX,
  ] }),
  component: SujetsPage,
});

function SujetsPage() {
  const { type, classe, matiere, sujet } = Route.useSearch();
  return (
    <PorteSujets titre="Sujets et exercices" icone={<FileText className="h-6 w-6 text-primary" />} chemin="/sujets" theme="sujets"
      intro="Sujets type BEPC et Bac, exercices et corrigés pour t'entraîner.">
      {(user) => (
        <>
          {sujet ? <VueSujet id={sujet} userId={user.id} /> : <Catalogue type={type} classe={classe} matiere={matiere} />}
          <BlocAbonnement userId={user.id} />
        </>
      )}
    </PorteSujets>
  );
}

/* ---------- catalogue ---------- */
function Catalogue({ type, classe, matiere }: { type: string; classe: string; matiere: string }) {
  const nav = useNavigate({ from: "/sujets" });
  const [liste, setListe] = useState<Sujet[] | null>(null);
  const [erreur, setErreur] = useState("");
  useEffect(() => {
    let annule = false;
    lireTable<Sujet>("sujets", (q) => q.eq("publie", true))
      .then((l) => { if (!annule) setListe(l); })
      .catch((e) => { if (!annule) setErreur(msg(e)); });
    return () => { annule = true; };
  }, []);
  const changer = (maj: Partial<{ type: string; classe: string; matiere: string }>) =>
    void nav({ search: (s) => ({ ...s, ...maj, sujet: "" }), replace: true });
  const matieres = getClasse(classe)?.matieres ?? [];

  if (erreur) return <p className="card-soft text-sm text-destructive">Impossible de charger les sujets : {erreur}<br />Vérifie ta connexion et réessaie.</p>;
  if (!liste) return <p className="text-sm text-muted-foreground">Chargement…</p>;

  const filtres = liste.filter((s) => (!type || s.type === type) && (!classe || s.classe === classe) && (!matiere || s.matiere === matiere));
  const trie = [...filtres].sort((a, b) => (b.annee ?? 0) - (a.annee ?? 0));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => changer({ type: "" })} className={`pill !px-3 !py-1.5 text-xs ${!type ? "pill-on" : ""}`}>Tous</button>
        {TYPES_SUJET.map((t) => (
          <button key={t.id} onClick={() => changer({ type: t.id })} className={`pill !px-3 !py-1.5 text-xs ${type === t.id ? "pill-on" : ""}`}>{t.emoji} {t.court}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select className="input" aria-label="Classe" value={classe} onChange={(e) => changer({ classe: e.target.value, matiere: "" })}>
          <option value="">Toutes les classes</option>
          {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
        <select className="input" aria-label="Matière" value={matiere} disabled={!classe} onChange={(e) => changer({ matiere: e.target.value })}>
          <option value="">Toutes les matières</option>
          {matieres.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
        </select>
      </div>
      {trie.length === 0 && <p className="card-soft text-sm text-muted-foreground">{liste.length === 0 ? "Les sujets arrivent bientôt." : "Aucun sujet pour ce choix."}</p>}
      <div className="space-y-2">
        {trie.map((s) => {
          const c = getClasse(s.classe);
          const m = c?.matieres.find((x) => x.id === s.matiere);
          return (
            <Link key={s.id} to="/sujets" search={{ type, classe, matiere, sujet: s.id }} className="feature-card flex items-center gap-3">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{s.titre}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{nomType(s.type)} · {c?.nom ?? s.classe} · {m?.nom ?? s.matiere}{s.annee ? ` · ${s.annee}` : ""}</span>
              </span>
              {s.gratuit
                ? <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">Gratuit</span>
                : <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />}
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- un sujet ---------- */
function VueSujet({ id, userId }: { id: string; userId: string }) {
  const etat = useAcces(userId);
  const [sujet, setSujet] = useState<Sujet | null | undefined>(undefined);
  const [fichiers, setFichiers] = useState<FichierSujet[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [corrige, setCorrige] = useState(false);

  useEffect(() => {
    let annule = false;
    setSujet(undefined); setFichiers(null); setErreur(""); setCorrige(false);
    db.from("sujets").select("*").eq("id", id).maybeSingle().then(({ data, error }: { data: Sujet | null; error: { message: string } | null }) => {
      if (annule) return;
      if (error) setErreur(error.message); else setSujet(data);
    });
    return () => { annule = true; };
  }, [id]);

  const peutLire = !!sujet && (sujet.gratuit || etat.acces);
  useEffect(() => {
    if (!sujet || etat.chargement || !peutLire) return;
    let annule = false;
    (async () => {
      const l = await lireTable<FichierSujet>("sujets_fichiers", (q) => q.eq("sujet_id", sujet.id));
      await prechargerLiensSujet(l.flatMap((f) => (f.chemin ? [f.chemin] : []))).catch(() => {});
      if (!annule) setFichiers(l);
    })().catch((e) => { if (!annule) setErreur(msg(e)); });
    return () => { annule = true; };
  }, [sujet, etat.chargement, peutLire]);

  if (erreur) return <p className="card-soft text-sm text-destructive">Impossible de charger ce sujet : {erreur}</p>;
  if (sujet === undefined || etat.chargement) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (!sujet) return <p className="card-soft text-sm">Ce sujet n'est pas disponible.</p>;

  const c = getClasse(sujet.classe);
  const m = c?.matieres.find((x) => x.id === sujet.matiere);
  const entete = (
    <div className="space-y-1">
      <h2 className="font-display text-2xl font-bold leading-tight">{sujet.titre}</h2>
      <p className="text-xs text-muted-foreground">{nomType(sujet.type)} · {c?.nom ?? sujet.classe} · {m?.nom ?? sujet.matiere}{sujet.annee ? ` · ${sujet.annee}` : ""}</p>
      {sujet.description.trim() && <p className="whitespace-pre-wrap pt-1 text-sm">{sujet.description}</p>}
    </div>
  );
  if (!peutLire) return (
    <div className="space-y-4">
      {entete}
      <Verrou titre="Ce sujet est réservé aux abonnés" texte="Abonne-toi pour lire tous les sujets, les exercices et leurs corrigés, et utiliser IA ReviseBF." />
    </div>
  );

  const enonces = (fichiers ?? []).filter((f) => f.role === "sujet");
  const corriges = (fichiers ?? []).filter((f) => f.role === "corrige");
  return (
    <div className="space-y-4">
      {entete}
      {!fichiers ? <p className="text-sm text-muted-foreground">Chargement des fichiers…</p> : (
        <>
          {enonces.length === 0 && <p className="text-sm text-muted-foreground">Le contenu de ce sujet arrive bientôt.</p>}
          {enonces.map((f) => <Fichier key={f.id} f={f} />)}
          {corriges.length > 0 && (
            !corrige
              ? <button onClick={() => setCorrige(true)} className="btn-ghost w-full"><Eye className="h-4 w-4" /> Voir le corrigé</button>
              : <div className="space-y-4"><h3 className="font-display text-lg font-bold text-primary">Corrigé</h3>{corriges.map((f) => <Fichier key={f.id} f={f} />)}</div>
          )}
        </>
      )}
      <Link to="/espace-ia" className="btn-primary w-full"><Sparkles className="h-4 w-4" /> Me faire aider par IA ReviseBF</Link>
    </div>
  );
}

function Fichier({ f }: { f: FichierSujet }) {
  const [lien, setLien] = useState<string | null>(f.chemin ? lienSujetEnCache(f.chemin) : null);
  const [erreur, setErreur] = useState("");
  useEffect(() => {
    if (!f.chemin) return;
    if (lienSujetEnCache(f.chemin)) { setLien(lienSujetEnCache(f.chemin)); return; }
    let annule = false;
    lienSujet(f.chemin).then((u) => { if (!annule) setLien(u); }).catch(() => { if (!annule) setErreur("Impossible de charger ce fichier. Vérifie ta connexion."); });
    return () => { annule = true; };
  }, [f.chemin]);
  const titre = f.titre ? <h3 className="mb-3 font-display text-lg font-bold">{f.titre}</h3> : null;
  if (erreur) return <div className="card-soft !px-4 !py-5">{titre}<p className="text-sm text-destructive">{erreur}</p></div>;

  if (f.type === "texte") return (
    <div className="card-soft !px-4 !py-5">
      {titre}
      <div className="space-y-4 text-[17px] leading-8 sm:text-lg">
        {analyserTexte(f.contenu ?? "").map((b, i) =>
          b.t === "h1" ? <h4 key={i} className="pt-1 font-display text-2xl font-bold text-primary">{b.texte}</h4>
          : b.t === "h2" ? <h5 key={i} className="pt-1 font-display text-xl font-bold">{b.texte}</h5>
          : b.t === "ul" ? <ul key={i} className="list-disc space-y-1 pl-5">{b.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
          : b.t === "photo" || b.t === "video" ? null
          : <p key={i} className="whitespace-pre-wrap">{"texte" in b ? b.texte : ""}</p>)}
      </div>
    </div>
  );
  if (f.type === "pdf") return (
    <div className="card-soft !px-4 !py-5">
      {titre}
      {lien
        ? <a href={lien} target="_blank" rel="noopener noreferrer" className="btn-primary w-full"><FileText className="h-4 w-4" /> Ouvrir le PDF <ExternalLink className="h-4 w-4" /></a>
        : <p className="text-sm text-muted-foreground">Chargement du PDF…</p>}
      <p className="mt-2 text-xs text-muted-foreground">Le PDF s'ouvre dans ton lecteur. Tu peux zoomer avec deux doigts.</p>
    </div>
  );
  return (
    <div className="card-soft !px-4 !py-5">
      {titre}
      {lien
        ? <a href={lien} target="_blank" rel="noopener noreferrer" aria-label="Agrandir la page"><img src={lien} alt={f.titre || "Page du sujet"} loading="eager" decoding="async" className="w-full rounded-xl border border-border" /></a>
        : <p className="text-sm text-muted-foreground">Chargement de l'image…</p>}
      <p className="mt-2 text-xs text-muted-foreground">Touche l'image pour l'ouvrir en grand.</p>
    </div>
  );
}
