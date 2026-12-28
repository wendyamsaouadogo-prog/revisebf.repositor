import { useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";

const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/";
/* eslint-disable @typescript-eslint/no-explicit-any */
let moteur: Promise<any> | null = null;
/** Le lecteur PDF n'est téléchargé qu'une fois (et peut être préparé à l'avance). */
export function preparerPdf(): Promise<any> {
  if (!moteur) {
    moteur = import(/* @vite-ignore */ `${PDFJS}pdf.min.mjs`).then((lib: any) => { lib.GlobalWorkerOptions.workerSrc = `${PDFJS}pdf.worker.min.mjs`; return lib; });
    moteur.catch(() => { moteur = null; });
  }
  return moteur;
}
export async function ouvrirPdf(url: string): Promise<any> {
  const lib = await preparerPdf();
  return lib.getDocument({ url }).promise;
}
export async function dessinerPage(doc: any, n: number, largeur: number): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(n);
  const vue = page.getViewport({ scale: largeur / page.getViewport({ scale: 1 }).width });
  const toile = document.createElement("canvas");
  toile.width = vue.width; toile.height = vue.height;
  await page.render({ canvasContext: toile.getContext("2d"), viewport: vue }).promise;
  return toile;
}

/** Pages d'un PDF dessinées dans l'application (se charge quand elle devient visible). */
export function PagesPdf({ url, max = 30, largeur = 1100 }: { url: string; max?: number; largeur?: number }) {
  const zone = useRef<HTMLDivElement>(null);
  const [etat, setEtat] = useState("Chargement du PDF…");
  useEffect(() => {
    const el = zone.current; if (!el) return;
    let annule = false;
    const voir = new IntersectionObserver(async ([x]) => {
      if (!x?.isIntersecting) return;
      voir.disconnect();
      try {
        const doc = await ouvrirPdf(url);
        for (let n = 1; n <= Math.min(doc.numPages, max) && !annule; n++) {
          const toile = await dessinerPage(doc, n, largeur);
          if (annule) return;
          toile.className = "mb-2 w-full rounded-lg bg-white shadow";
          el.appendChild(toile); setEtat("");
        }
      } catch { if (!annule) setEtat("Impossible d'afficher ce PDF. Vérifie ta connexion."); }
    });
    voir.observe(el);
    return () => { annule = true; voir.disconnect(); el.replaceChildren(); };
  }, [url, max, largeur]);
  return <div>{etat && <p className="p-3 text-center text-xs text-muted-foreground">{etat}</p>}<div ref={zone} /></div>;
}

/** Lecture en plein écran, sans quitter l'application. */
export function PleinEcran({ url, pdf, titre, protege, onFermer }: { url: string; pdf?: boolean; titre: string; protege?: boolean; onFermer: () => void }) {
  const [zoom, setZoom] = useState(1);
  return (
    <div role="dialog" aria-modal="true" aria-label={titre} className="fixed inset-0 z-[100] flex flex-col bg-background">
      <div className="flex items-center gap-2 border-b border-border p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <p className="min-w-0 flex-1 truncate font-display text-sm font-bold">{titre}</p>
        <button aria-label="Réduire" className="pill !px-3" onClick={() => setZoom((z) => Math.max(1, z - 0.5))}><ZoomOut className="h-4 w-4" /></button>
        <button aria-label="Agrandir" className="pill !px-3" onClick={() => setZoom((z) => Math.min(3, z + 0.5))}><ZoomIn className="h-4 w-4" /></button>
        <button aria-label="Fermer" className="pill pill-on !px-3" onClick={onFermer}><X className="h-4 w-4" /></button>
      </div>
      <div className={`flex-1 overflow-auto p-2 ${protege ? "protege" : ""}`} onContextMenu={protege ? (e) => e.preventDefault() : undefined}>
        <div style={{ width: `${zoom * 100}%` }} className="mx-auto">
          {pdf ? <PagesPdf url={url} largeur={1600} /> : <img src={url} alt={titre} className="w-full" />}
        </div>
      </div>
    </div>
  );
}
