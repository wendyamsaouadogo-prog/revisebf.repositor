// Moteur de l'IA ReviseBF. Ce fichier ne tourne que sur le serveur : la clé n'arrive jamais dans le navigateur.
// Variables à ajouter sur Vercel (Settings → Environment Variables) :
//   IA_API_KEY = la clé du service d'IA (obligatoire). L'ancien nom GEMINI_API_KEY marche toujours.
//   IA_MODEL   = nom du modèle (facultatif). L'ancien nom GEMINI_MODEL marche toujours.
import { consigneIA, type DemandeIA } from "@/lib/ia-validation";

export type ConfigGemini = { cle: string; modele: string };

export function lireConfigGemini(): ConfigGemini | null {
  const cle = (process.env["IA_API_KEY"] ?? process.env["GEMINI_API_KEY"])?.trim();
  if (!cle) return null;
  const modele = ((process.env["IA_MODEL"] ?? process.env["GEMINI_MODEL"])?.trim() || "gemini-flash-latest").replace(/[^A-Za-z0-9._-]/g, "");
  return { cle, modele };
}

type Reponse = {
  candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string; status?: string };
};

export async function appelerGemini(cfg: ConfigGemini, demande: DemandeIA): Promise<string> {
  const contents = demande.messages.map((m) => ({
    role: m.role,
    parts: [
      ...m.pieces.map((p) => ({ inlineData: { mimeType: p.mime, data: p.data } })),
      { text: m.texte || "Voici mon sujet. Aide-moi à le comprendre et à le traiter." },
    ],
  }));
  let res: Response;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${cfg.modele}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": cfg.cle },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: consigneIA(demande.classe, demande.matiere) }] },
        contents,
        generationConfig: { maxOutputTokens: 4096 },
      }),
      signal: AbortSignal.timeout(55_000),
    });
  } catch {
    throw new Error("IA ReviseBF met trop de temps à répondre. Réessaie dans un instant.");
  }
  const json = (await res.json().catch(() => ({}))) as Reponse;
  if (!res.ok) {
    if (res.status === 429) throw new Error("IA ReviseBF est très sollicitée en ce moment. Réessaie dans une minute.");
    // Détails techniques : uniquement dans les journaux du serveur, jamais montrés à l'élève.
    console.error("[IA ReviseBF]", res.status, json.error?.message);
    throw new Error("IA ReviseBF n'a pas pu répondre. Réessaie dans un instant.");
  }
  if (json.promptFeedback?.blockReason) throw new Error("IA ReviseBF ne peut pas traiter ce contenu. Essaie avec une autre photo ou un autre texte.");
  const texte = (json.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  if (!texte) throw new Error("IA ReviseBF n'a rien répondu. Reformule ta question ou renvoie une photo plus nette.");
  return texte;
}
