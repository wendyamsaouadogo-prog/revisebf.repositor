// Moteur de l'IA ReviseBF. Ce fichier ne tourne que sur le serveur : la clé n'arrive jamais dans le navigateur.
// Variables à ajouter sur Vercel (Settings → Environment Variables) :
//   IA_API_KEY = la clé du service d'IA (obligatoire). L'ancien nom GEMINI_API_KEY marche toujours.
//   IA_MODEL   = nom du modèle (facultatif). L'ancien nom GEMINI_MODEL marche toujours.
import { consigneIA, type DemandeIA } from "@/lib/ia-validation";

export type ConfigGemini = { cle: string; modele: string };

export function lireConfigGemini(): ConfigGemini | null {
  const cle = (process.env["IA_API_KEY"] ?? process.env["GEMINI_API_KEY"])?.trim();
  if (!cle) return null;
  const modele = ((process.env["IA_MODEL"] ?? process.env["GEMINI_MODEL"])?.trim() || "").replace(/[^A-Za-z0-9._-]/g, "");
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
  // Relais automatique : si un modèle tarde, est saturé ou échoue, le suivant prend la suite.
  // Durées (ms) : 54 s au total au maximum.
  const modeles = [...new Set([cfg.modele, "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.1-flash-lite"].filter(Boolean))].slice(0, 3);
  const delais = [22_000, 20_000, 12_000];
  const corps = JSON.stringify({
    systemInstruction: { parts: [{ text: consigneIA(demande.classe, demande.matiere) }] },
    contents,
    // Réflexion courte : réponses nettement plus rapides.
    generationConfig: { maxOutputTokens: 4096, thinkingConfig: { thinkingLevel: "low" } },
  });
  let sature = false;
  let bloque = false;
  for (const [i, modele] of modeles.entries()) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modele}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": cfg.cle },
        body: corps,
        signal: AbortSignal.timeout(delais[i] ?? 12_000),
      });
      const json = (await res.json().catch(() => ({}))) as Reponse;
      if (!res.ok) {
        sature ||= res.status === 429;
        // Détails techniques : uniquement dans les journaux du serveur, jamais montrés à l'élève.
        console.error("[IA ReviseBF]", modele, res.status, json.error?.message);
        continue;
      }
      if (json.promptFeedback?.blockReason) { bloque = true; break; }
      const texte = (json.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
      if (texte) return texte;
    } catch (e) {
      console.error("[IA ReviseBF]", modele, e instanceof Error ? e.name : e);
    }
  }
  if (bloque) throw new Error("IA ReviseBF ne peut pas traiter ce contenu. Essaie avec une autre photo ou un autre texte.");
  if (sature) throw new Error("IA ReviseBF est très sollicitée en ce moment. Réessaie dans une minute.");
  throw new Error("IA ReviseBF n'a pas pu répondre. Réessaie dans un instant.");
}
