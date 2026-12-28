import { construireComplet } from "@/data/curriculum";

/** Texte du fichier src/data/sommaire.ts. */
export async function construireSommaire(): Promise<string> {
  const lignes = (await construireComplet()).map((c) => {
    const matieres = c.matieres.map((m) => ({
      id: m.id, nom: m.nom, emoji: m.emoji,
      lecons: m.lecons.map((l) => [l.id, l.titre, m.questions.filter((q) => q.lecon === l.id).length]),
    }));
    return `  ${JSON.stringify(c.id)}: ${JSON.stringify(matieres)},`;
  });
  return `// GÉNÉRÉ par tools/generer-sommaire.mjs — ne pas modifier à la main.
export type SommaireMatiere = { id: string; nom: string; emoji: string; lecons: [string, string, number][] };
export const SOMMAIRE: Record<string, SommaireMatiere[]> = {
${lignes.join("\n")}
};
`;
}
