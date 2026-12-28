import { messageClair } from "@/lib/erreurs";
import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronRight, Eye, FileText, Lock, Sparkles } from "lucide-react";
import { CLASSES, getClasse } from "@/data/curriculum";
import { analyserTexte } from "@/lib/cours-texte";
import { msg } from "@/lib/admin";
import { useAcces, type EtatAcces } from "@/lib/abonnement";
import {
  lireTable, nomType, TYPES_SUJET,
  type FichierSujet, type Sujet,
} from "@/lib/sujets";
import { db } from "@/lib/db";
import { nomMatiere } from "@/lib/matieres";
import { Apercu } from "@/components/sujets/Apercu";
import { lireCache } from "@/lib/cache";
import { useDonnees } from "@/lib/donnees";
import { fichierLocal } from "@/lib/fichiers";
import { miniatureGardee } from "@/lib/apercus";
import { PagesPdf, PleinEcran, preparerPdf } from "@/components/sujets/Lecteur";
import { PorteSujets, Verrou } from "@/components/sujets/Porte";
import { BoutonTelecharger, nomTelechargement } from "@/components/sujets/Telecharger";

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
      {(user) => (sujet ? <VueSujet id={sujet} userId={user.id} /> : <Catalogue type={type} classe={classe} matiere={matiere} />)}
    </PorteSujets>
  );
}

/* ---------- catalogue ---------- */
function Catalogue({ type, classe, matiere }: { type: string; classe: string; matiere: string }) {
  const nav = useNavigate({ from: "/sujets" });
  const { data: liste, erreur } = useDonnees<Sujet[]>("sujets", () => lireTable<Sujet>("sujets", (q) => q.eq("publie", true)));
  useEffect(() => { void preparerPdf().catch(() => {}); }, []);
  const changer = (maj: Partial<{ type: string; classe: string; matiere: string }>) =>
    void nav({ search: (s) => ({ ...s, ...maj, sujet: "" }), replace: true });
  const matieres = [...new Set(liste?.filter((s) => !classe || s.classe === classe).map((s) => s.matiere) ?? [])];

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
        <select className="input" aria-label="Matière" value={matiere} onChange={(e) => changer({ matiere: e.target.value })}>
          <option value="">Toutes les matières</option>
          {matieres.map((m) => <option key={m} value={m}>{nomMatiere(m, classe)}</option>)}
        </select>
      </div>
      {trie.length === 0 && <p className="card-soft text-sm text-muted-foreground">{liste.length === 0 ? "Les sujets arrivent bientôt." : "Aucun sujet pour ce choix."}</p>}
      <div className="protege grid grid-cols-2 gap-3 sm:grid-cols-3" onContextMenu={(e) => e.preventDefault()}>
        {trie.map((s) => (
          <Link key={s.id} to="/sujets" search={{ type, classe, matiere, sujet: s.id }} className="feature-card flex flex-col gap-2 !p-2">
            <span className="flex items-center justify-between gap-1">
              <span className="truncate rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">{nomType(s.type)}</span>
              {s.gratuit && <span className="text-[10px] font-bold text-primary">Gratuit</span>}
            </span>
            <Apercu id={s.id} verrou={!s.gratuit} />
            <span className="line-clamp-2 text-sm font-bold leading-snug">{s.titre}</span>
            <span className="text-[11px] text-muted-foreground">{getClasse(s.classe)?.nom ?? s.classe} · {nomMatiere(s.matiere, s.classe)}{s.annee ? ` · ${s.annee}` : ""}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ---------- un sujet ---------- */
function VueSujet({ id, userId }: { id: string; userId: string }) {
  const etat = useAcces(userId);
  const [corrige, setCorrige] = useState(false);
  useEffect(() => { setCorrige(false); void preparerPdf().catch(() => {}); }, [id]);
  const connu = lireCache<Sujet[]>("sujets")?.find((x) => x.id === id) ?? null;
  const fiche = useDonnees<{ sujet: Sujet | null }>(`sujet:${id}`, async () => {
    const { data, error } = await db.from("sujets").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(messageClair(error));
    return { sujet: data as Sujet | null };
  });
  const contenu = useDonnees<FichierSujet[]>(`fichiers:${userId}:${id}`, () => lireTable<FichierSujet>("sujets_fichiers", (q) => q.eq("sujet_id", id)));
  const sujet = fiche.data ? fiche.data.sujet : (connu ?? undefined);
  const peutLire = !!sujet && (sujet.gratuit || etat.acces);
  const fichiers = contenu.data;
  const erreur = (!sujet && fiche.erreur) || contenu.erreur;

  if (erreur) return <p className="card-soft text-sm text-destructive">Impossible de charger ce sujet : {erreur}</p>;
  if (sujet === undefined || (etat.chargement && !sujet?.gratuit)) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (!sujet) return <p className="card-soft text-sm">Ce sujet n'est pas disponible.</p>;

  const entete = (
    <div className="space-y-3">
      <div className="rounded-3xl p-5 text-primary-foreground shadow-lg" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" }}>
        <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">{nomType(sujet.type)}</span>
        <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight">{sujet.titre}</h2>
        <p className="mt-1 text-sm opacity-90">{getClasse(sujet.classe)?.nom ?? sujet.classe} · {nomMatiere(sujet.matiere, sujet.classe)}{sujet.annee ? ` · ${sujet.annee}` : ""}</p>
      </div>
      {sujet.description.trim() && <div className="card-soft"><p className="mb-1 text-xs font-bold uppercase text-primary">Description</p><p className="whitespace-pre-wrap text-sm leading-relaxed">{sujet.description}</p></div>}
    </div>
  );
  if (!peutLire) return (
    <div className="space-y-4">
      {entete}
      <Verrou retour="/sujets" titre="Ce sujet est réservé aux abonnés" texte="Abonne-toi pour lire tous les sujets, les exercices et leurs corrigés, et utiliser IA ReviseBF." />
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
          {enonces.map((f) => <Fichier key={f.id} f={f} sujet={sujet.titre} acces={etat} />)}
          {corriges.length > 0 && (
            !corrige
              ? <button onClick={() => setCorrige(true)} className="btn-ghost w-full"><Eye className="h-4 w-4" /> Voir le corrigé</button>
              : <div className="space-y-4"><h3 className="font-display text-lg font-bold text-primary">Corrigé</h3>{corriges.map((f) => <Fichier key={f.id} f={f} sujet={sujet.titre} acces={etat} />)}</div>
          )}
        </>
      )}
      <Link to="/espace-ia" search={{ sujet: sujet.id }} className="btn-primary w-full"><Sparkles className="h-4 w-4" /> Me faire aider par IA ReviseBF</Link>
    </div>
  );
}

function Fichier({ f, sujet, acces }: { f: FichierSujet; sujet: string; acces: EtatAcces }) {
  const [lien, setLien] = useState<string | null>(null);
  const [attente, setAttente] = useState("");
  const [erreur, setErreur] = useState("");
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => {
    if (!f.chemin) return;
    let annule = false;
    void miniatureGardee(f.chemin).then((m) => { if (!annule && m) setAttente(m); });
    fichierLocal(f.chemin).then((u) => { if (!annule) setLien(u); }).catch(() => { if (!annule) setErreur("Impossible de charger ce fichier. Vérifie ta connexion."); });
    return () => { annule = true; };
  }, [f.chemin]);
  const titre = f.titre ? <h3 className="mb-3 font-display text-lg font-bold">{f.titre}</h3> : null;
  // Sans abonnement : ni appui long, ni clic droit, ni copie (le sujet reste lisible à l'écran).
  const protege = !acces.acces;
  const bloquerMenu = protege ? (e: React.MouseEvent) => e.preventDefault() : undefined;
  const nomFichier = nomTelechargement(
    [sujet, f.role === "corrige" ? "corrigé" : "", f.titre].filter(Boolean).join(" - "),
    f.type === "texte" ? "txt" : (f.chemin?.split(".").pop() ?? (f.type === "pdf" ? "pdf" : "jpg")),
  );
  if (erreur) return <div className="card-soft !px-4 !py-5">{titre}<p className="text-sm text-destructive">{erreur}</p></div>;

  if (f.type === "texte") return (
    <div className="card-soft !px-4 !py-5">
      {titre}
      <div className={`space-y-4 text-[17px] leading-8 sm:text-lg ${protege ? "protege" : ""}`} onContextMenu={bloquerMenu}>
        {analyserTexte(f.contenu ?? "").map((b, i) =>
          b.t === "h1" ? <h4 key={i} className="pt-1 font-display text-2xl font-bold text-primary">{b.texte}</h4>
          : b.t === "h2" ? <h5 key={i} className="pt-1 font-display text-xl font-bold">{b.texte}</h5>
          : b.t === "ul" ? <ul key={i} className="list-disc space-y-1 pl-5">{b.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
          : b.t === "photo" || b.t === "video" ? null
          : <p key={i} className="whitespace-pre-wrap">{"texte" in b ? b.texte : ""}</p>)}
      </div>
      <BoutonTelecharger acces={acces} texte={f.contenu ?? ""} nom={nomFichier} />
    </div>
  );
  const nom = f.titre || "Sujet";
  return (
    <div className={`card-soft !px-4 !py-5 ${protege ? "protege" : ""}`} onContextMenu={bloquerMenu}>
      {titre}
      {!lien ? (
        <div className="space-y-2">
          {attente && <img src={attente} alt={`Aperçu de ${nom}`} className="w-full rounded-xl border border-border" />}
          <p className="text-center text-sm text-muted-foreground">Chargement du document…</p>
        </div>
      ) : (
        <>
          <button type="button" onClick={() => setOuvert(true)} className="block max-h-[28rem] w-full overflow-hidden rounded-xl border border-border bg-muted">
            {f.type === "pdf" ? <PagesPdf url={lien} max={1} /> : <img src={lien} alt={nom} className="w-full" />}
          </button>
          <button type="button" onClick={() => setOuvert(true)} className="btn-primary mt-3 w-full"><FileText className="h-4 w-4" /> Lire en grand</button>
          {ouvert && <PleinEcran url={lien} pdf={f.type === "pdf"} titre={nom} protege={protege} onFermer={() => setOuvert(false)} />}
        </>
      )}
      <BoutonTelecharger acces={acces} url={lien} nom={nomFichier} />
    </div>
  );
}
