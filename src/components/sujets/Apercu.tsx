import { useEffect, useRef, useState } from "react";
import { FileText, Lock } from "lucide-react";
import { miniature, premierFichier, type PremierFichier } from "@/lib/apercus";

/** Miniature : première page de l'énoncé, préparée seulement quand la carte est visible. */
export function Apercu({ id, verrou }: { id: string; verrou?: boolean }) {
  const zone = useRef<HTMLSpanElement>(null);
  const [f, setF] = useState<PremierFichier | null>(null);
  const [image, setImage] = useState("");
  useEffect(() => {
    const el = zone.current; if (!el) return;
    let annule = false;
    const voir = new IntersectionObserver(async ([x]) => {
      if (!x?.isIntersecting) return;
      voir.disconnect();
      try {
        const fichier = await premierFichier(id);
        if (!fichier || annule) return;
        setF(fichier);
        if (fichier.chemin) { const petite = await miniature(fichier); if (!annule) setImage(petite); }
      } catch { /* on garde l'icône */ }
    }, { rootMargin: "200px" });
    voir.observe(el);
    return () => { annule = true; voir.disconnect(); };
  }, [id]);
  return (
    <span ref={zone} className="pointer-events-none relative block aspect-[3/4] w-full overflow-hidden rounded-xl border border-border bg-white">
      {image ? <img src={image} alt="" className="h-full w-full object-cover object-top" />
        : f?.type === "texte" ? <span className="block whitespace-pre-wrap p-2 text-[8px] leading-tight text-neutral-800">{f.contenu?.slice(0, 600)}</span>
        : <span className="grid h-full place-items-center bg-muted">{verrou ? <Lock className="h-8 w-8 text-muted-foreground" /> : <FileText className="h-8 w-8 text-muted-foreground" />}</span>}
    </span>
  );
}
