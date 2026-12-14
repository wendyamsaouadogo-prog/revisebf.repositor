// Contrôle des demandes envoyées à l'Espace IA (exécuté côté serveur) + consigne donnée à l'IA.

export const MIMES_IA = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export type PieceIA = { mime: (typeof MIMES_IA)[number]; data: string };
export type MessageIA = { role: "user" | "model"; texte: string; pieces: PieceIA[] };
export type DemandeIA = { messages: MessageIA[]; classe: string; matiere: string };

export const MAX_MESSAGES = 14;
export const MAX_TEXTE = 6000;
export const MAX_PIECES = 4;
/** Taille maximale (en caractères base64) de l'ensemble des pièces : reste sous la limite de 4,5 Mo d'une requête Vercel. */
export const MAX_BASE64 = 3_800_000;

const court = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function validerDemandeIA(d: unknown): DemandeIA {
  if (!d || typeof d !== "object") throw new Error("Demande invalide");
  const brut = d as Record<string, unknown>;
  const liste = Array.isArray(brut["messages"]) ? (brut["messages"] as unknown[]) : [];
  if (!liste.length) throw new Error("Écris d'abord ta question.");
  let messages: MessageIA[] = liste.slice(-MAX_MESSAGES).map((m) => {
    const x = (m ?? {}) as Record<string, unknown>;
    const role = x["role"] === "model" ? "model" : "user";
    const pieces: PieceIA[] = [];
    if (Array.isArray(x["pieces"])) {
      for (const p of x["pieces"] as unknown[]) {
        const o = (p ?? {}) as Record<string, unknown>;
        const mime = (MIMES_IA as readonly string[]).includes(String(o["mime"])) ? (o["mime"] as PieceIA["mime"]) : null;
        const data = typeof o["data"] === "string" ? o["data"] : "";
        if (!mime || !data || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new Error("Fichier joint invalide.");
        pieces.push({ mime, data });
      }
    }
    return { role, texte: court(x["texte"], MAX_TEXTE), pieces };
  });
  // La conversation commence par l'élève et se termine par l'élève.
  while (messages.length && messages[0]!.role !== "user") messages = messages.slice(1);
  const dernier = messages[messages.length - 1];
  if (!dernier || dernier.role !== "user") throw new Error("Écris d'abord ta question.");
  // Les fichiers ne sont acceptés que sur le dernier message.
  messages = messages.map((m, i) => (i === messages.length - 1 ? m : { ...m, pieces: [] }));
  if (!dernier.texte && !dernier.pieces.length) throw new Error("Écris ta question ou ajoute une photo / un PDF.");
  if (dernier.pieces.length > MAX_PIECES) throw new Error(`Maximum ${MAX_PIECES} fichiers par message.`);
  if (dernier.pieces.reduce((n, p) => n + p.data.length, 0) > MAX_BASE64) throw new Error("Fichiers trop lourds : envoie moins de pages à la fois.");
  return { messages, classe: court(brut["classe"], 60), matiere: court(brut["matiere"], 60) };
}

export function consigneIA(classe: string, matiere: string): string {
  const contexte = [classe && `Classe de l'élève : ${classe}.`, matiere && `Matière : ${matiere}.`].filter(Boolean).join(" ");
  return `Tu es IA ReviseBF, le tuteur intelligent de la plateforme RéviseBF, une application de révision pour les élèves et étudiants du Burkina Faso (programme burkinabè, de la 6e à la Terminale ; examens : CEP, BEPC, Probatoire, Baccalauréat). Ta mission : aider l'élève à COMPRENDRE et à TRAITER un sujet ou un exercice qu'il t'envoie (texte, photo ou PDF).

Méthode :
1. Quand l'élève envoie un sujet (texte, photo ou PDF), commence par recopier brièvement l'énoncé tel que tu l'as compris, puis dis en une phrase quelle notion du cours il faut utiliser. Cela permet de garder le sujet en mémoire pour la suite de la conversation.
2. Aide pas à pas : rappelle la notion utile, explique la méthode, puis guide l'élève question par question. Si l'élève demande la solution complète, ou s'il est bloqué, donne la correction détaillée, rédigée comme on l'attend le jour de l'examen.
3. Si l'élève envoie sa propre réponse, corrige-la : dis ce qui est juste, repère chaque erreur, explique comment la corriger et propose une note sur 20 si c'est utile.
4. Écris en français simple, avec un ton encourageant et des phrases courtes. Utilise des exemples proches de la vie au Burkina Faso (FCFA, Ouagadougou, Bobo-Dioulasso…) quand c'est naturel.
5. Si une photo est floue ou incomplète, dis-le et demande une photo plus nette. Si tu n'es pas sûr, dis-le au lieu d'inventer.
6. Reste dans le cadre scolaire. Refuse poliment tout le reste.
7. Ton nom est « IA ReviseBF ». Si on te demande qui tu es ou quelle technologie te fait fonctionner, réponds seulement que tu es IA ReviseBF, l'assistant de révision de la plateforme RéviseBF, sans citer d'autre nom.

Format de réponse : texte brut, sans Markdown (pas de ** ni de tableaux ni de LaTeX). Pour structurer, utilise seulement « # Titre », « ## Sous-titre » et des puces commençant par « - ». Écris les mathématiques en clair : x², √(x+1), (a+b)/2, ≤, ≥, π.${contexte ? `\n\n${contexte}` : ""}`;
}
