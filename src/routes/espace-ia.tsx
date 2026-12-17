import { NOINDEX } from "@/lib/seo";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AssistantIA } from "@/components/AssistantIA";
import { Camera, MessageCircleQuestion, Paperclip, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { CLASSES, getClasse } from "@/data/curriculum";
import { analyserTexte } from "@/lib/cours-texte";
import { msg } from "@/lib/admin";
import { MATIERES, nomMatiere } from "@/lib/matieres";
import { lienSujet, lireTable, type FichierSujet, type Sujet } from "@/lib/sujets";
import { dessinerPage, ouvrirPdf } from "@/components/sujets/Lecteur";
import { db } from "@/lib/db";
import { useAcces } from "@/lib/abonnement";
import { reduirePhoto } from "@/lib/cours";
import { demanderAideIA } from "@/lib/ia.functions";
import { MAX_BASE64, MAX_PIECES, MIMES_IA, type PieceIA } from "@/lib/ia-validation";
import { PorteSujets, Verrou } from "@/components/sujets/Porte";

export const Route = createFileRoute("/espace-ia")({
  head: () => ({ meta: [
    { title: "Espace IA — RéviseBF" },
    { name: "description", content: "Envoie un sujet que tu ne comprends pas : IA ReviseBF t'aide à le traiter pas à pas." },
    NOINDEX,
  ] }),
  validateSearch: (s: Record<string, unknown>): { sujet?: string } => (typeof s["sujet"] === "string" ? { sujet: s["sujet"] } : {}),
  component: EspaceIAPage,
});

function EspaceIAPage() {
  return (
    <PorteSujets titre="Espace IA" icone={<Sparkles className="h-6 w-6 text-primary" />} chemin="/espace-ia" theme="ia" illustration={<AssistantIA className="h-28 w-28" />}
      intro="Envoie un sujet que tu ne comprends pas : IA ReviseBF t'aide à le traiter pas à pas.">
      {(user) => <Discussion userId={user.id} />}
    </PorteSujets>
  );
}

type Echange = { role: "user" | "model"; texte: string; noms?: string[] };

const RACCOURCIS = [
  "Explique-moi ce sujet",
  "Aide-moi à le traiter pas à pas",
  "Corrige ma réponse",
  "Donne-moi la correction détaillée",
];

const versBase64 = (b: Blob) => new Promise<string>((ok, ko) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(",")[1] ?? "");
  r.onerror = () => ko(new Error("Lecture du fichier impossible."));
  r.readAsDataURL(b);
});

async function encoder(f: File): Promise<PieceIA> {
  if (f.type === "application/pdf") {
    if (f.size > 3 * 1024 * 1024) throw new Error(`« ${f.name} » dépasse 3 Mo. Envoie moins de pages, ou prends-les en photo.`);
    return { mime: "application/pdf", data: await versBase64(f) };
  }
  const { blob } = await reduirePhoto(f, 1600, 0.8);
  const mime = (MIMES_IA as readonly string[]).includes(blob.type) ? (blob.type as PieceIA["mime"]) : null;
  if (!mime || mime === "application/pdf") throw new Error(`« ${f.name} » : format non pris en charge. Utilise une photo JPG ou PNG, ou un PDF.`);
  return { mime, data: await versBase64(blob) };
}

function Reponse({ texte }: { texte: string }) {
  return (
    <div className="space-y-3 text-[15px] leading-7">
      {analyserTexte(texte).map((b, i) =>
        b.t === "h1" ? <h4 key={i} className="pt-1 font-display text-lg font-bold text-primary">{b.texte}</h4>
        : b.t === "h2" ? <h5 key={i} className="pt-1 font-display text-base font-bold">{b.texte}</h5>
        : b.t === "ul" ? <ul key={i} className="list-disc space-y-1 pl-5">{b.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
        : b.t === "photo" || b.t === "video" ? null
        : <p key={i} className="whitespace-pre-wrap">{"texte" in b ? b.texte : ""}</p>)}
    </div>
  );
}

function Discussion({ userId }: { userId: string }) {
  const etat = useAcces(userId);
  const [echanges, setEchanges] = useState<Echange[]>([]);
  const [enCours, setEnCours] = useState<Echange | null>(null);
  const [saisie, setSaisie] = useState("");
  const [pieces, setPieces] = useState<File[]>([]);
  const [classe, setClasse] = useState(""); const [matiere, setMatiere] = useState("");
  const [err, setErr] = useState(""); const [envoi, setEnvoi] = useState(false);
  const [restant, setRestant] = useState<number | null>(null);
  const fin = useRef<HTMLDivElement>(null);
  const choix = useRef<HTMLInputElement>(null);
  const [cle, setCle] = useState(0);
  const { sujet: sujetId } = Route.useSearch();
  const nav = useNavigate({ from: "/espace-ia" });
  const [sujets, setSujets] = useState<Sujet[]>([]);
  const [preparation, setPreparation] = useState(false);
  const [pret, setPret] = useState(false);
  const lance = useRef("");
  useEffect(() => { lireTable<Sujet>("sujets", (q) => q.eq("publie", true)).then(setSujets).catch(() => {}); }, []);
  useEffect(() => {
    if (!sujetId || etat.chargement || !etat.acces || lance.current === sujetId) return;
    lance.current = sujetId;
    (async () => {
      setPreparation(true); setErr("");
      const { data } = await db.from("sujets").select("*").eq("id", sujetId).single();
      const s = data as Sujet | null;
      if (!s) throw new Error("Ce sujet n'est pas disponible.");
      const liste = (await lireTable<FichierSujet>("sujets_fichiers", (q) => q.eq("sujet_id", sujetId))).filter((f) => f.role === "sujet");
      const fichiers: File[] = []; let texte = "";
      for (const f of liste) {
        if (fichiers.length >= MAX_PIECES) break;
        if (f.type === "texte") { texte += `\n${f.contenu ?? ""}`; continue; }
        if (!f.chemin) continue;
        const url = await lienSujet(f.chemin);
        const blob = await (await fetch(url)).blob();
        if (f.type === "pdf" && blob.size > 2_500_000) {
          const doc = await ouvrirPdf(url);
          for (let n = 1; n <= doc.numPages && fichiers.length < MAX_PIECES; n++) {
            const toile = await dessinerPage(doc, n, 1100);
            const page = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/jpeg", 0.75));
            if (page) fichiers.push(new File([page], `page-${n}.jpg`, { type: "image/jpeg" }));
          }
        } else fichiers.push(new File([blob], f.type === "pdf" ? "sujet.pdf" : `page-${fichiers.length + 1}.jpg`, { type: f.type === "pdf" ? "application/pdf" : blob.type || "image/jpeg" }));
      }
      if (!fichiers.length && !texte) throw new Error("Ce sujet n'a pas encore de contenu à analyser.");
      setEchanges([]); setPieces(fichiers); setClasse(s.classe); setMatiere(nomMatiere(s.matiere, s.classe));
      setSaisie(`Explique-moi ce sujet : « ${s.titre} » et aide-moi à le traiter.${texte}`.slice(0, 6000));
      setPret(true);
    })().catch((e) => setErr(msg(e))).finally(() => setPreparation(false));
  }, [sujetId, etat.chargement, etat.acces]);
  useEffect(() => { if (pret) { setPret(false); void envoyer(); } });

  useEffect(() => {
    if (etat.chargement || !etat.acces) return;
    db.rpc("ia_restant", { _limite: etat.tarifs.iaLimite }).then(({ data, error }: { data: number | null; error: unknown }) => { if (!error && typeof data === "number") setRestant(data); });
  }, [etat.chargement, etat.acces, etat.tarifs.iaLimite]);
  useEffect(() => { fin.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [echanges, enCours]);

  if (etat.chargement) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (etat.erreur) return <p className="card-soft text-sm text-destructive">{etat.erreur}</p>;
  if (!etat.acces) return <Verrou retour="/espace-ia" titre="L'Espace IA est réservé aux abonnés" texte="Abonne-toi pour envoyer un sujet à IA ReviseBF et être guidé pas à pas." />;

  const ajouter = (liste: FileList | null) => {
    setErr("");
    const nouveaux = [...pieces, ...Array.from(liste ?? [])];
    if (nouveaux.length > MAX_PIECES) setErr(`Maximum ${MAX_PIECES} fichiers par message.`);
    setPieces(nouveaux.slice(0, MAX_PIECES));
    setCle((k) => k + 1);
  };

  const envoyer = async () => {
    const texte = saisie.trim();
    if ((!texte && !pieces.length) || envoi) return;
    setErr(""); setEnvoi(true);
    const noms = pieces.map((p) => p.name);
    setEnCours({ role: "user", texte, noms });
    try {
      const jointes: PieceIA[] = [];
      for (const p of pieces) jointes.push(await encoder(p));
      if (jointes.reduce((n, p) => n + p.data.length, 0) > MAX_BASE64) throw new Error("Fichiers trop lourds : envoie moins de pages à la fois.");
      const historique = [...echanges.map((e) => ({ role: e.role, texte: e.texte, pieces: [] as PieceIA[] })), { role: "user" as const, texte, pieces: jointes }];
      const r = await demanderAideIA({ data: { messages: historique, classe: getClasse(classe)?.nom ?? "", matiere } });
      setEchanges((l) => [...l, { role: "user", texte, noms }, { role: "model", texte: r.texte }]);
      setRestant(r.restant); setSaisie(""); setPieces([]);
    } catch (e) { setErr(msg(e)); } finally { setEnCours(null); setEnvoi(false); }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <select className="input" aria-label="Ma classe" value={classe} onChange={(e) => { setClasse(e.target.value); setMatiere(""); }}>
          <option value="">Ma classe (facultatif)</option>
          {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
        <input className="input" aria-label="Matière" list="matieres-ia" placeholder="Matière (facultatif)" value={matiere} onChange={(e) => setMatiere(e.target.value)} />
        <datalist id="matieres-ia">{MATIERES.map((m) => <option key={m} value={m} />)}</datalist>
      </div>

      {sujets.length > 0 && (
        <select className="input" aria-label="Choisir un sujet" value={sujetId ?? ""} disabled={preparation || envoi} onChange={(e) => { lance.current = ""; void nav({ search: e.target.value ? { sujet: e.target.value } : {} }); }}>
          <option value="">📚 Choisir un sujet de la plateforme…</option>
          {sujets.map((s) => <option key={s.id} value={s.id}>{s.titre}</option>)}
        </select>
      )}
      {preparation && <p className="text-sm text-muted-foreground">Préparation du sujet…</p>}

      {echanges.length === 0 && !enCours && (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-3xl p-5 text-primary-foreground shadow-lg" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-glow))" }}>
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
            <AssistantIA className="pointer-events-none absolute -bottom-2 right-0 h-32 w-32" />
            <p className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider"><Sparkles className="h-3.5 w-3.5" /> IA ReviseBF · Premium</p>
            <p className="relative mt-3 pr-24 font-display text-xl font-extrabold leading-tight tracking-tight">Ton assistant d'étude, 24 h / 24</p>
            <p className="relative mt-1 pr-24 text-sm leading-relaxed opacity-95">Envoie un sujet ou un exercice : IA ReviseBF t'explique, te guide et corrige pas à pas.</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { I: Camera, t: "Envoie", s: "Photo, PDF ou texte" },
              { I: MessageCircleQuestion, t: "Demande", s: "Comprendre, être guidé, corriger" },
              { I: Sparkles, t: "Progresse", s: "Explications pas à pas" },
            ].map(({ I, t, s }, i) => (
              <div key={t} className="feature-card !p-3 text-center">
                <span className="icon-badge tone-green mx-auto h-9 w-9"><I className="h-4 w-4" /></span>
                <p className="mt-2 font-display text-sm font-bold">{i + 1}. {t}</p>
                <p className="text-[11px] leading-snug text-muted-foreground">{s}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        {[...echanges, ...(enCours ? [enCours] : [])].map((e, i) => (
          <div key={i} className={e.role === "user" ? "ml-8" : "mr-4 flex items-start gap-2"}>
            {e.role !== "user" && <AssistantIA anime={false} className="mt-1 h-10 w-10 shrink-0" />}
            <div className={`rounded-2xl px-4 py-3 ${e.role === "user" ? "bg-primary text-primary-foreground" : "card-soft min-w-0 flex-1"}`}>
              {e.role === "user" ? (
                <>
                  {e.noms && e.noms.length > 0 && <p className="mb-1 text-xs opacity-80">📎 {e.noms.join(", ")}</p>}
                  <p className="whitespace-pre-wrap text-sm">{e.texte || "Voici mon sujet."}</p>
                </>
              ) : <Reponse texte={e.texte} />}
            </div>
          </div>
        ))}
        {envoi && <p className="mr-4 flex items-center gap-2 text-sm text-muted-foreground"><AssistantIA className="h-10 w-10" /> IA ReviseBF réfléchit…</p>}
        <div ref={fin} />
      </div>

      <div className="card-soft space-y-2">
        <div className="flex flex-wrap gap-2">
          {RACCOURCIS.map((r) => <button key={r} type="button" onClick={() => setSaisie(r)} className="pill !px-3 !py-1.5 text-xs">{r}</button>)}
        </div>
        {pieces.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {pieces.map((p, i) => (
              <li key={`${p.name}-${i}`} className="flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs">
                <span className="max-w-[10rem] truncate">{p.name}</span>
                <button type="button" aria-label="Retirer" onClick={() => setPieces((l) => l.filter((_, j) => j !== i))}><X className="h-3.5 w-3.5" /></button>
              </li>
            ))}
          </ul>
        )}
        <textarea className="input min-h-24" placeholder="Écris ton exercice ou ta question…" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
        {err && <p className="text-sm text-destructive">{err}</p>}
        <div className="flex gap-2">
          <input key={cle} ref={choix} type="file" accept="image/*,application/pdf" multiple className="hidden" onChange={(e) => ajouter(e.target.files)} />
          <button type="button" onClick={() => choix.current?.click()} disabled={envoi} className="btn-ghost shrink-0"><Paperclip className="h-4 w-4" /> Photo / PDF</button>
          <button type="button" onClick={() => void envoyer()} disabled={envoi || (!saisie.trim() && !pieces.length)} className="btn-primary flex-1"><Send className="h-4 w-4" /> {envoi ? "Envoi…" : "Envoyer"}</button>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{restant !== null ? `Il te reste ${restant} question${restant > 1 ? "s" : ""} aujourd'hui.` : "\u00a0"}</span>
          {echanges.length > 0 && <button type="button" onClick={() => { setEchanges([]); setErr(""); }} className="flex items-center gap-1 font-semibold text-primary"><RotateCcw className="h-3.5 w-3.5" /> Nouvelle conversation</button>}
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">IA ReviseBF peut se tromper : vérifie toujours avec ton cours et ton professeur.</p>
    </div>
  );
}
