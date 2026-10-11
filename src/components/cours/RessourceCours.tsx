import { useEffect, useState } from "react";
import { ExternalLink, FileText } from "lucide-react";
import { analyserTexte } from "@/lib/cours-texte";
import { lienTemporaire, lireLienVideo, type Ressource } from "@/lib/cours";

/** true tant que l'application est au premier plan (false dès qu'on la quitte). */
function usePremierPlan() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const maj = () => setVisible(document.visibilityState === "visible");
    maj();
    document.addEventListener("visibilitychange", maj);
    return () => document.removeEventListener("visibilitychange", maj);
  }, []);
  return visible;
}

/** Affiche une ressource d'un cours : vidéo, PDF, photo/page manuscrite ou texte. */
export function RessourceCours({ r }: { r: Ressource }) {
  const [lien, setLien] = useState<string | null>(null);
  const [erreur, setErreur] = useState("");
  const premierPlan = usePremierPlan();

  // On quitte l'application : les vidéos s'arrêtent (pas de son en arrière-plan).
  useEffect(() => {
    if (!premierPlan) document.querySelectorAll("video").forEach((v) => v.pause());
  }, [premierPlan]);

  useEffect(() => {
    if (!r.chemin) { setLien(null); return; }
    let annule = false;
    lienTemporaire(r.chemin)
      .then((u) => { if (!annule) setLien(u); })
      .catch(() => { if (!annule) setErreur("Impossible de charger ce fichier. Vérifie ta connexion."); });
    return () => { annule = true; };
  }, [r.chemin]);

  const titre = r.titre ? <h3 className="mb-2 font-display text-base font-bold">{r.titre}</h3> : null;
  if (erreur) return <div className="card-soft">{titre}<p className="text-sm text-destructive">{erreur}</p></div>;

  if (r.type === "texte") {
    return (
      <div className="card-soft">
        {titre}
        <div className="space-y-3 text-sm leading-relaxed">
          {analyserTexte(r.contenu ?? "").map((b, i) =>
            b.t === "h1" ? <h4 key={i} className="pt-1 font-display text-lg font-bold text-primary">{b.texte}</h4>
            : b.t === "h2" ? <h5 key={i} className="pt-1 font-display text-base font-bold">{b.texte}</h5>
            : b.t === "ul" ? <ul key={i} className="list-disc space-y-1 pl-5">{b.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
            : <p key={i} className="whitespace-pre-wrap">{b.texte}</p>)}
        </div>
      </div>
    );
  }

  if (r.type === "video") {
    const externe = r.url ? lireLienVideo(r.url) : null;
    return (
      <div className="card-soft">
        {titre}
        {externe?.genre === "iframe" && (
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            {!premierPlan ? <div className="flex h-full items-center justify-center text-sm text-white/70">Vidéo en pause</div> : <iframe src={externe.src} title={r.titre || "Vidéo du cours"} className="h-full w-full" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
          </div>
        )}
        {externe?.genre === "direct" && <video src={externe.src} controls playsInline preload="metadata" className="w-full rounded-xl bg-black" />}
        {r.chemin && (lien
          ? <video src={lien} controls playsInline preload="metadata" className="w-full rounded-xl bg-black" />
          : <p className="text-sm text-muted-foreground">Chargement de la vidéo…</p>)}
        {!externe && !r.chemin && <p className="text-sm text-muted-foreground">Vidéo indisponible.</p>}
      </div>
    );
  }

  if (r.type === "pdf") {
    return (
      <div className="card-soft">
        {titre}
        {lien ? (
          <a href={lien} target="_blank" rel="noopener noreferrer" className="btn-primary w-full"><FileText className="h-4 w-4" /> Ouvrir le cours en PDF <ExternalLink className="h-4 w-4" /></a>
        ) : <p className="text-sm text-muted-foreground">Chargement du PDF…</p>}
        <p className="mt-2 text-xs text-muted-foreground">Le PDF s'ouvre dans ton lecteur. Tu peux zoomer avec deux doigts.</p>
      </div>
    );
  }

  // image : photo ou page manuscrite
  return (
    <div className="card-soft">
      {titre}
      {lien ? (
        <a href={lien} target="_blank" rel="noopener noreferrer" aria-label="Agrandir la page">
          <img src={lien} alt={r.titre || "Page du cours"} loading="lazy" className="w-full rounded-xl border border-border" />
        </a>
      ) : <p className="text-sm text-muted-foreground">Chargement de l'image…</p>}
      <p className="mt-2 text-xs text-muted-foreground">Touche l'image pour l'ouvrir en grand.</p>
    </div>
  );
}
