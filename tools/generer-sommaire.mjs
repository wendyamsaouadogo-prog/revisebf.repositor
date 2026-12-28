// Régénère src/data/sommaire.ts (titres des leçons et nombre de questions) à partir des fichiers de questions.
// Lancé automatiquement avant chaque mise en ligne (npm run build).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const racine = fileURLToPath(new URL("..", import.meta.url));
const serveur = await createServer({
  root: racine, configFile: false, logLevel: "error", appType: "custom",
  server: { middlewareMode: true },
  resolve: { alias: { "@": `${racine}src` } },
});
try {
  const { construireSommaire } = await serveur.ssrLoadModule("/src/lib/sommaire.ts");
  writeFileSync(`${racine}src/data/sommaire.ts`, await construireSommaire());
  console.log("src/data/sommaire.ts à jour.");
} finally {
  await serveur.close();
}
