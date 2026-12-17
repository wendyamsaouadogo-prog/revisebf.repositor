import { useEffect, useState } from "react";
import { FileText, Lock } from "lucide-react";
import { db } from "@/lib/db";
import { lienSujet, type FichierSujet } from "@/lib/sujets";
import { PagesPdf } from "@/components/sujets/Lecteur";

/** Miniature : première page de l'énoncé. */
export function Apercu({ id, verrou }: { id: string; verrou?: boolean }) {
  const [f, setF] = useState<FichierSujet | null>(null);
  const [url, setUrl] = useState("");
  useEffect(() => {
    let annule = false;
    (async () => {
      const { data } = await db.from("sujets_fichiers").select("*").eq("sujet_id", id).eq("role", "sujet").order("ordre").limit(1);
      const x = (data as FichierSujet[] | null)?.[0];
      if (!x || annule) return;
      setF(x);
      if (x.chemin) { const u = await lienSujet(x.chemin); if (!annule) setUrl(u); }
    })().catch(() => {});
    return () => { annule = true; };
  }, [id]);
  return (
    <span className="pointer-events-none relative block aspect-[3/4] w-full overflow-hidden rounded-xl border border-border bg-white">
      {f?.type === "image" && url ? <img src={url} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
        : f?.type === "pdf" && url ? <PagesPdf url={url} max={1} largeur={400} />
        : f?.type === "texte" ? <span className="block whitespace-pre-wrap p-2 text-[8px] leading-tight text-neutral-800">{f.contenu?.slice(0, 600)}</span>
        : <span className="grid h-full place-items-center bg-muted">{verrou ? <Lock className="h-8 w-8 text-muted-foreground" /> : <FileText className="h-8 w-8 text-muted-foreground" />}</span>}
    </span>
  );
}
