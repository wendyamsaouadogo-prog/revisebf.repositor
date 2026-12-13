import { useEffect, useRef, useState } from "react";
import { ExternalLink, FileText, ListVideo, Play } from "lucide-react";
import { analyserTexte } from "@/lib/cours-texte";
import { lireVideosPlaylist } from "@/lib/playlist.functions";
import { adresseYoutube, formaterTemps, lienEnCache, lienTemporaire, lireLienVideo, separerChapitresVideo, type ChapitreVideo, type LienVideo, type Ressource } from "@/lib/cours";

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

/** Photo ou vidéo insérée au milieu d'un cours écrit. */
function MediaInsere({ genre, src, legende, premierPlan }: { genre: "photo" | "video"; src: string; legende: string; premierPlan: boolean }) {
  const web = /^https?:\/\//i.test(src);
  const [lien, setLien] = useState<string | null>(web ? src : lienEnCache(src));
  const [err, setErr] = useState(false);
  useEffect(() => {
    if (web || lienEnCache(src)) return;
    let annule = false;
    lienTemporaire(src).then((u) => { if (!annule) setLien(u); }).catch(() => { if (!annule) setErr(true); });
    return () => { annule = true; };
  }, [src, web]);
  const externe = genre === "video" && web ? lireLienVideo(src) : null;
  return (
    <figure className="my-1">
      {err ? <p className="text-xs text-destructive">Illustration indisponible.</p>
        : !lien ? <p className="text-xs text-muted-foreground">Chargement de l'illustration…</p>
        : genre === "photo" ? (
          <a href={lien} target="_blank" rel="noopener noreferrer" aria-label="Agrandir l'illustration">
            <img src={lien} alt={legende || "Illustration du cours"} loading="eager" decoding="async" className="w-full rounded-xl border border-border" />
          </a>
        ) : externe?.genre === "iframe" ? (
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            {premierPlan && <iframe src={externe.src} title={legende || "Vidéo illustrative"} className="h-full w-full" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
          </div>
        ) : <video src={externe?.src ?? lien} controls playsInline preload="metadata" className="w-full rounded-xl bg-black" />}
      {legende && <figcaption className="mt-1 text-center text-sm italic text-muted-foreground">{legende}</figcaption>}
    </figure>
  );
}

function Texte({ brut, premierPlan }: { brut: string; premierPlan: boolean }) {
  return (
    <div className="space-y-4 text-[17px] leading-8 sm:text-lg">
      {analyserTexte(brut).map((b, i) =>
        b.t === "h1" ? <h4 key={i} className="pt-1 font-display text-2xl font-bold text-primary">{b.texte}</h4>
        : b.t === "h2" ? <h5 key={i} className="pt-1 font-display text-xl font-bold">{b.texte}</h5>
        : b.t === "ul" ? <ul key={i} className="list-disc space-y-1 pl-5">{b.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
        : b.t === "photo" || b.t === "video" ? <MediaInsere key={i} genre={b.t} src={b.src} legende={b.legende} premierPlan={premierPlan} />
        : <p key={i} className="whitespace-pre-wrap">{"texte" in b ? b.texte : ""}</p>)}
    </div>
  );
}

/** Vidéo d'un cours (lien YouTube / Vimeo, fichier .mp4 ou vidéo envoyée) avec ses chapitres cliquables. */
function VideoCours({ externe, lien, lienOriginal, chapitres, premierPlan, titre }: {
  externe: LienVideo | null; lien: string | null; lienOriginal: string | null; chapitres: ChapitreVideo[]; premierPlan: boolean; titre: string;
}) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [actif, setActif] = useState<number | null>(null);
  const playlistId = externe?.playlistId ?? null;
  const [liste, setListe] = useState<{ videos: { id: string; titre: string; duree: string; miniature: string }[]; titre: string } | null>(null);
  const [erreurListe, setErreurListe] = useState(false);
  const [courante, setCourante] = useState<string | null>(null); // vidéo choisie dans la playlist
  const [lancee, setLancee] = useState(false);                    // l'élève a cliqué : on démarre la lecture

  useEffect(() => {
    if (!playlistId) return;
    let annule = false;
    setListe(null); setErreurListe(false); setCourante(null); setLancee(false);
    lireVideosPlaylist({ data: { id: playlistId } })
      .then((l) => { if (!annule) setListe(l); })
      .catch(() => { if (!annule) setErreurListe(true); });
    return () => { annule = true; };
  }, [playlistId]);

  const choisir = (id: string) => { setCourante(id); setLancee(true); setActif(null); };
  const srcLecteur = playlistId && courante ? adresseYoutube(courante, playlistId, lancee) : externe?.src ?? "";
  const indexCourant = liste && courante ? liste.videos.findIndex((v) => v.id === courante) : -1;

  const aller = (c: ChapitreVideo, i: number) => {
    setActif(i);
    if (externe?.genre === "iframe") {
      const w = iframe.current?.contentWindow; if (!w) return;
      if (externe.fournisseur === "vimeo") {
        w.postMessage(JSON.stringify({ method: "setCurrentTime", value: c.debut }), "https://player.vimeo.com");
        w.postMessage(JSON.stringify({ method: "play" }), "https://player.vimeo.com");
      } else {
        w.postMessage(JSON.stringify({ event: "command", func: "seekTo", args: [c.debut, true] }), "*");
        w.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "*");
      }
    } else if (video.current) {
      video.current.currentTime = c.debut;
      void video.current.play().catch(() => {});
    }
  };
  const ecouter = () => { try { iframe.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*"); } catch { /* sans importance */ } };

  return (
    <>
      {externe?.genre === "iframe" && (
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          {!premierPlan ? <div className="flex h-full items-center justify-center text-sm text-white/70">Vidéo en pause</div> : <iframe key={srcLecteur} ref={iframe} onLoad={ecouter} src={srcLecteur} title={titre || "Vidéo du cours"} className="h-full w-full" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
        </div>
      )}
      {externe?.genre === "direct" && <video ref={video} src={externe.src} controls playsInline preload="metadata" className="w-full rounded-xl bg-black" />}
      {!externe && (lien
        ? <video ref={video} src={lien} controls playsInline preload="metadata" className="w-full rounded-xl bg-black" />
        : <p className="text-sm text-muted-foreground">Chargement de la vidéo…</p>)}
      {externe?.genre === "iframe" && lienOriginal && (
        <p className="mt-2 text-xs text-muted-foreground">
          La vidéo ne s'affiche pas ? <a href={lienOriginal} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">Ouvrir sur {externe.fournisseur === "vimeo" ? "Vimeo" : "YouTube"}</a>
        </p>
      )}
      {playlistId && (
        <div className="mt-3">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <ListVideo className="h-4 w-4 text-primary" />
            {liste ? `${liste.titre || "Playlist"} · ${liste.videos.length} vidéo${liste.videos.length > 1 ? "s" : ""}` : "Vidéos de la playlist"}
          </p>
          {!liste && !erreurListe && <p className="text-sm text-muted-foreground">Chargement de la liste des vidéos…</p>}
          {erreurListe && <p className="text-xs text-muted-foreground">La liste des vidéos n'a pas pu être chargée. Utilise les boutons « suivant » du lecteur ci-dessus pour passer d'une vidéo à l'autre.</p>}
          {liste && (
            <ul className="max-h-[28rem] divide-y divide-border overflow-y-auto rounded-xl border border-border">
              {liste.videos.map((v, i) => {
                const en = (courante ? v.id === courante : i === 0);
                return (
                  <li key={`${v.id}-${i}`}>
                    <button type="button" onClick={() => choisir(v.id)} className={`flex w-full items-center gap-3 px-2.5 py-2 text-left text-sm hover:bg-muted ${en ? "bg-primary/10" : ""}`}>
                      <span className="w-5 shrink-0 text-center text-xs font-bold text-muted-foreground">{en && lancee ? <Play className="mx-auto h-3.5 w-3.5 text-primary" /> : i + 1}</span>
                      <span className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                        <img src={v.miniature} alt="" loading="lazy" className="h-full w-full object-cover" />
                        {v.duree && <span className="absolute bottom-0.5 right-0.5 rounded bg-black/75 px-1 text-[10px] font-semibold text-white">{v.duree}</span>}
                      </span>
                      <span className={`min-w-0 flex-1 leading-snug ${en ? "font-semibold text-primary" : ""}`}>{v.titre}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {liste && indexCourant >= 0 && <p className="mt-1.5 text-xs text-muted-foreground">Vidéo {indexCourant + 1} sur {liste.videos.length}</p>}
        </div>
      )}
      {chapitres.length > 0 && (
        <div className="mt-3">
          <p className="mb-2 text-sm font-semibold">Chapitres de la vidéo</p>
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {chapitres.map((c, i) => (
              <li key={`${c.debut}-${i}`}>
                <button type="button" onClick={() => aller(c, i)} className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm hover:bg-muted ${actif === i ? "bg-primary/10 text-primary" : ""}`}>
                  <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs font-bold">{formaterTemps(c.debut)}</span>
                  <span className="min-w-0 flex-1">{c.titre}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

/** Affiche une ressource d'un cours : vidéo, PDF, photo/page manuscrite ou texte. */
export function RessourceCours({ r }: { r: Ressource }) {
  const [lien, setLien] = useState<string | null>(r.chemin ? lienEnCache(r.chemin) : null);
  const [erreur, setErreur] = useState("");
  const premierPlan = usePremierPlan();

  // On quitte l'application : les vidéos s'arrêtent (pas de son en arrière-plan).
  useEffect(() => {
    if (!premierPlan) document.querySelectorAll("video").forEach((v) => v.pause());
  }, [premierPlan]);

  useEffect(() => {
    if (!r.chemin) { setLien(null); return; }
    if (lienEnCache(r.chemin)) { setLien(lienEnCache(r.chemin)); return; }
    let annule = false;
    lienTemporaire(r.chemin)
      .then((u) => { if (!annule) setLien(u); })
      .catch(() => { if (!annule) setErreur("Impossible de charger ce fichier. Vérifie ta connexion."); });
    return () => { annule = true; };
  }, [r.chemin]);

  const titre = r.titre ? <h3 className="mb-3 font-display text-xl font-bold">{r.titre}</h3> : null;
  if (erreur) return <div className="card-soft !px-4 !py-5">{titre}<p className="text-sm text-destructive">{erreur}</p></div>;

  if (r.type === "texte") {
    return (
      <div className="card-soft !px-4 !py-5">
        {titre}
        <Texte brut={r.contenu ?? ""} premierPlan={premierPlan} />
      </div>
    );
  }

  if (r.type === "video") {
    const externe = r.url ? lireLienVideo(r.url) : null;
    const { description, chapitres } = separerChapitresVideo(r.contenu);
    return (
      <div className="card-soft !px-4 !py-5">
        {titre}
        {(externe || r.chemin)
          ? <VideoCours externe={externe} lien={r.chemin ? lien : null} lienOriginal={r.url} chapitres={chapitres} premierPlan={premierPlan} titre={r.titre} />
          : <p className="text-sm text-muted-foreground">Vidéo indisponible.</p>}
        {description ? <div className="mt-3"><Texte brut={description} premierPlan={premierPlan} /></div> : null}
      </div>
    );
  }

  if (r.type === "pdf") {
    return (
      <div className="card-soft !px-4 !py-5">
        {titre}
        {lien ? (
          <a href={lien} target="_blank" rel="noopener noreferrer" className="btn-primary w-full"><FileText className="h-4 w-4" /> Ouvrir le cours en PDF <ExternalLink className="h-4 w-4" /></a>
        ) : <p className="text-sm text-muted-foreground">Chargement du PDF…</p>}
        <p className="mt-2 text-xs text-muted-foreground">Le PDF s'ouvre dans ton lecteur. Tu peux zoomer avec deux doigts.</p>
        {r.contenu?.trim() ? <div className="mt-3"><Texte brut={r.contenu} premierPlan={premierPlan} /></div> : null}
      </div>
    );
  }

  // image : photo ou page manuscrite
  return (
    <div className="card-soft !px-4 !py-5">
      {titre}
      {lien ? (
        <a href={lien} target="_blank" rel="noopener noreferrer" aria-label="Agrandir la page">
          <img src={lien} alt={r.titre || "Page du cours"} loading="eager" decoding="async" className="w-full rounded-xl border border-border" />
        </a>
      ) : <p className="text-sm text-muted-foreground">Chargement de l'image…</p>}
      <p className="mt-2 text-xs text-muted-foreground">Touche l'image pour l'ouvrir en grand.</p>
      {r.contenu?.trim() ? <div className="mt-3"><Texte brut={r.contenu} premierPlan={premierPlan} /></div> : null}
    </div>
  );
}
