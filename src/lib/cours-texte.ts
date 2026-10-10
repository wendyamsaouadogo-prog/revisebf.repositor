// Mise en forme simple d'un cours écrit à la main dans l'espace admin :
//   # Grand titre      ## Sous-titre      - puce      ligne vide = nouveau paragraphe
export type Bloc =
  | { t: "h1" | "h2" | "p"; texte: string }
  | { t: "ul"; items: string[] };

export function analyserTexte(brut: string): Bloc[] {
  const blocs: Bloc[] = [];
  let para: string[] = [];
  let puces: string[] = [];
  const finPara = () => { if (para.length) blocs.push({ t: "p", texte: para.join("\n") }); para = []; };
  const finPuces = () => { if (puces.length) blocs.push({ t: "ul", items: puces }); puces = []; };
  for (const ligne of brut.replace(/\r\n?/g, "\n").split("\n")) {
    const l = ligne.trimEnd();
    if (!l.trim()) { finPara(); finPuces(); continue; }
    const puce = /^\s*[-•*]\s+(.*)$/.exec(l);
    if (/^##\s+/.test(l)) { finPara(); finPuces(); blocs.push({ t: "h2", texte: l.replace(/^##\s+/, "") }); }
    else if (/^#\s+/.test(l)) { finPara(); finPuces(); blocs.push({ t: "h1", texte: l.replace(/^#\s+/, "") }); }
    else if (puce) { finPara(); puces.push(puce[1] ?? ""); }
    else { finPuces(); para.push(l); }
  }
  finPara(); finPuces();
  return blocs;
}
