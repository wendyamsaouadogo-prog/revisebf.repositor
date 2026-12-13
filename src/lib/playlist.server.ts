// Lecture de la liste des vidéos d'une playlist YouTube. Ce fichier ne tourne que sur le serveur.
// Méthode 1 (recommandée, fiable) : variable YOUTUBE_API_KEY sur Vercel (clé « YouTube Data API v3 », gratuite).
// Méthode 2 (sans clé) : lecture de la page publique de la playlist, puis du flux RSS (15 vidéos max) si la page échoue.

export type VideoPlaylist = { id: string; titre: string; duree: string; miniature: string };
export type ListePlaylist = { videos: VideoPlaylist[]; titre: string };

const CACHE = new Map<string, { expire: number; liste: ListePlaylist }>();
const MAX_VIDEOS = 200;
const miniature = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

const fmtDuree = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const d2 = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${d2(m)}:${d2(r)}` : `${m}:${d2(r)}`;
};
const isoVersSecondes = (iso: string) => {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
};

async function parApi(id: string, cle: string): Promise<ListePlaylist> {
  const videos: VideoPlaylist[] = [];
  let titre = "";
  let page = "";
  do {
    const u = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
    u.search = new URLSearchParams({ part: "snippet,contentDetails,status", playlistId: id, maxResults: "50", key: cle, ...(page ? { pageToken: page } : {}) }).toString();
    const r = await fetch(u);
    const j = (await r.json()) as { items?: { snippet?: { title?: string }; contentDetails?: { videoId?: string }; status?: { privacyStatus?: string } }[]; nextPageToken?: string; error?: { message?: string } };
    if (!r.ok) throw new Error(j.error?.message ?? "Erreur YouTube");
    for (const it of j.items ?? []) {
      const vid = it.contentDetails?.videoId;
      const titreV = it.snippet?.title ?? "";
      if (!vid || it.status?.privacyStatus === "private" || titreV === "Private video" || titreV === "Deleted video") continue;
      videos.push({ id: vid, titre: titreV, duree: "", miniature: miniature(vid) });
    }
    page = j.nextPageToken ?? "";
  } while (page && videos.length < MAX_VIDEOS);
  // durées (50 vidéos par requête)
  for (let i = 0; i < videos.length; i += 50) {
    const lot = videos.slice(i, i + 50);
    const u = new URL("https://www.googleapis.com/youtube/v3/videos");
    u.search = new URLSearchParams({ part: "contentDetails", id: lot.map((v) => v.id).join(","), key: cle }).toString();
    const r = await fetch(u).then((x) => x.json()).catch(() => null) as { items?: { id: string; contentDetails?: { duration?: string } }[] } | null;
    for (const it of r?.items ?? []) {
      const v = lot.find((x) => x.id === it.id);
      if (v && it.contentDetails?.duration) v.duree = fmtDuree(isoVersSecondes(it.contentDetails.duration));
    }
  }
  try {
    const u = new URL("https://www.googleapis.com/youtube/v3/playlists");
    u.search = new URLSearchParams({ part: "snippet", id, key: cle }).toString();
    const r = await fetch(u).then((x) => x.json()) as { items?: { snippet?: { title?: string } }[] };
    titre = r.items?.[0]?.snippet?.title ?? "";
  } catch { /* le titre est facultatif */ }
  return { videos, titre };
}

type Rend = { playlistVideoRenderer?: { videoId?: string; title?: { runs?: { text?: string }[]; simpleText?: string }; lengthText?: { simpleText?: string }; isPlayable?: boolean }; continuationItemRenderer?: { continuationEndpoint?: { continuationCommand?: { token?: string } } } };

function lireRendus(items: Rend[], videos: VideoPlaylist[]): string {
  let suite = "";
  for (const it of items) {
    const r = it.playlistVideoRenderer;
    if (r?.videoId) {
      if (r.isPlayable === false) continue;
      videos.push({ id: r.videoId, titre: r.title?.runs?.[0]?.text ?? r.title?.simpleText ?? "", duree: r.lengthText?.simpleText ?? "", miniature: miniature(r.videoId) });
    }
    const t = it.continuationItemRenderer?.continuationEndpoint?.continuationCommand?.token;
    if (t) suite = t;
  }
  return suite;
}

type Donnees = {
  contents?: { twoColumnBrowseResultsRenderer?: { tabs?: { tabRenderer?: { content?: { sectionListRenderer?: { contents?: { itemSectionRenderer?: { contents?: { playlistVideoListRenderer?: { contents?: Rend[] } }[] } }[] } } } }[] } };
  metadata?: { playlistMetadataRenderer?: { title?: string } };
};

function extraireJson(html: string, nom: string): unknown {
  const i = html.indexOf(nom);
  if (i < 0) return null;
  const debut = html.indexOf("{", i);
  let niveau = 0, chaine = false, echap = false;
  for (let k = debut; k < html.length; k++) {
    const c = html[k];
    if (chaine) { if (echap) echap = false; else if (c === "\\") echap = true; else if (c === '"') chaine = false; continue; }
    if (c === '"') chaine = true;
    else if (c === "{") niveau++;
    else if (c === "}") { niveau--; if (niveau === 0) return JSON.parse(html.slice(debut, k + 1)); }
  }
  return null;
}

const ENTETES = {
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  "accept-language": "fr-FR,fr;q=0.9,en;q=0.5",
  cookie: "CONSENT=YES+1; SOCS=CAI",
};

async function parPage(id: string): Promise<ListePlaylist> {
  const res = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(id)}&hl=fr`, { headers: ENTETES });
  const html = await res.text();
  const d = (extraireJson(html, "var ytInitialData =") ?? extraireJson(html, "ytInitialData =")) as Donnees | null;
  const items = d?.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents ?? [];
  const videos: VideoPlaylist[] = [];
  let suite = lireRendus(items, videos);
  // Au-delà de 100 vidéos, YouTube envoie la suite par « continuation ».
  const cleInnertube = /"INNERTUBE_API_KEY":"([^"]+)"/.exec(html)?.[1];
  const versionClient = /"INNERTUBE_CONTEXT_CLIENT_VERSION":"([^"]+)"/.exec(html)?.[1] ?? "2.20240101.00.00";
  for (let n = 0; suite && cleInnertube && n < 5 && videos.length < MAX_VIDEOS; n++) {
    const r = await fetch(`https://www.youtube.com/youtubei/v1/browse?key=${cleInnertube}`, {
      method: "POST", headers: { ...ENTETES, "content-type": "application/json" },
      body: JSON.stringify({ context: { client: { clientName: "WEB", clientVersion: versionClient, hl: "fr" } }, continuation: suite }),
    });
    const j = (await r.json().catch(() => null)) as { onResponseReceivedActions?: { appendContinuationItemsAction?: { continuationItems?: Rend[] } }[] } | null;
    const suivants = j?.onResponseReceivedActions?.[0]?.appendContinuationItemsAction?.continuationItems ?? [];
    suite = suivants.length ? lireRendus(suivants, videos) : "";
  }
  if (!videos.length) throw new Error("Page de playlist illisible");
  return { videos, titre: d?.metadata?.playlistMetadataRenderer?.title ?? "" };
}

async function parFlux(id: string): Promise<ListePlaylist> {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(id)}`, { headers: ENTETES });
  if (!res.ok) throw new Error("Playlist introuvable ou privée");
  const xml = await res.text();
  const decoder = (t: string) => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const videos: VideoPlaylist[] = [];
  for (const m of xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<title>([\s\S]*?)<\/title>/g)) {
    videos.push({ id: m[1] ?? "", titre: decoder(m[2] ?? ""), duree: "", miniature: miniature(m[1] ?? "") });
  }
  if (!videos.length) throw new Error("Playlist vide");
  return { videos, titre: decoder(/<title>([\s\S]*?)<\/title>/.exec(xml)?.[1] ?? "") };
}

export async function lirePlaylist(id: string): Promise<ListePlaylist> {
  const c = CACHE.get(id);
  if (c && c.expire > Date.now()) return c.liste;
  const cle = process.env["YOUTUBE_API_KEY"]?.trim();
  let liste: ListePlaylist | null = null;
  const essais: (() => Promise<ListePlaylist>)[] = [...(cle ? [() => parApi(id, cle)] : []), () => parPage(id), () => parFlux(id)];
  let derniere: unknown;
  for (const essai of essais) {
    try { const l = await essai(); if (l.videos.length) { liste = l; break; } } catch (e) { derniere = e; }
  }
  if (!liste) throw new Error(derniere instanceof Error ? derniere.message : "Playlist illisible");
  CACHE.set(id, { expire: Date.now() + 10 * 60_000, liste });
  return liste;
}
