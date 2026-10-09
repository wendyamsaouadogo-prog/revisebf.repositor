import { useEffect, useState } from "react";
import { CLASSES, getClasse } from "@/data/curriculum";
import { getSettings } from "@/lib/progress";

export function Picker({ onPick, cta }: { onPick: (classe: string, matiere: string) => void; cta: string }) {
  const [c, setC] = useState(CLASSES[0]!.id);
  const [m, setM] = useState(CLASSES[0]!.matieres[0]!.id);
  useEffect(() => { const s = getSettings().classe; if (s && getClasse(s)) { setC(s); setM(getClasse(s)!.matieres[0]!.id); } }, []);
  const classe = getClasse(c)!;
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-semibold">Classe</p>
        <div className="flex flex-wrap gap-2">
          {CLASSES.map((x) => (
            <button key={x.id} onClick={() => { setC(x.id); setM(x.matieres[0]!.id); }} className={x.id === c ? "pill pill-on" : "pill"}>{x.nom}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Matière</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {classe.matieres.map((x) => (
            <button key={x.id} onClick={() => setM(x.id)} className={x.id === m ? "pill pill-on" : "pill"}>{x.emoji} {x.nom}</button>
          ))}
        </div>
      </div>
      <button onClick={() => onPick(c, m)} className="btn-primary w-full">{cta}</button>
    </div>
  );
}
