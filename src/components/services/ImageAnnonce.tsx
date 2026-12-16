import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { nomTypeService, urlImageService, type Prestataire } from "@/lib/services";

/** Image d'une annonce, jamais rognée. Un toucher ouvre l'annonce complète en grand. */
export function ImageAnnonce({ fiche, children }: { fiche: Prestataire; children?: ReactNode }) {
  const src = fiche.image ? urlImageService(fiche.image) : "";
  const lieu = [fiche.quartier, fiche.ville].filter(Boolean).join(", ");
  const details: [string, string | null | undefined][] = [
    [fiche.type === "librairie" ? "Propose" : "Matières", fiche.matieres], ["Niveaux", fiche.niveaux], ["Tarif", fiche.tarif],
  ];
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="block w-full text-left">
          {src && <img src={src} alt={`Image de ${fiche.nom}`} loading="lazy" className="max-h-96 w-full rounded-xl border border-border bg-muted object-contain" />}
          <span className="mt-2 block text-center text-xs font-bold text-primary underline">{children ?? "Voir l'annonce complète"}</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[95vw] max-w-lg overflow-y-auto rounded-2xl p-4">
        <DialogTitle className="pr-6 font-display">{fiche.nom}</DialogTitle>
        <DialogDescription>{[nomTypeService(fiche.type), lieu].filter(Boolean).join(" · ")}</DialogDescription>
        {src && <img src={src} alt={`Image de ${fiche.nom}`} className="h-auto w-full rounded-xl" />}
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{fiche.description}</p>
        {details.map(([titre, valeur]) => valeur ? <p key={titre} className="text-sm"><strong>{titre} :</strong> {valeur}</p> : null)}
      </DialogContent>
    </Dialog>
  );
}
