// Régénère public/sitemap.xml à partir du programme intégré (classes, matières).
// À relancer après avoir ajouté une classe ou une matière :  npm run sitemap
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
  const { construireSitemap, cheminsSitemap } = await serveur.ssrLoadModule("/src/lib/sitemap.ts");
  writeFileSync(`${racine}public/sitemap.xml`, construireSitemap());
  console.log(`public/sitemap.xml écrit : ${cheminsSitemap().length} pages.`);
} finally {
  await serveur.close();
}
