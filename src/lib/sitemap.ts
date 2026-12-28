import { CLASSES_INTEGREES } from "@/data/curriculum";
import { SITE_URL } from "@/lib/seo";

/** Pages publiques à indexer. Les pages privées (compte, connexion, quiz, abonnement…) n'y figurent jamais. */
export const PAGES_FIXES = ["/", "/classes", "/classique", "/a-propos", "/aide", "/confidentialite", "/conditions", "/mentions-legales"] as const;

export function cheminsSitemap(): string[] {
  const chemins: string[] = [...PAGES_FIXES];
  for (const c of CLASSES_INTEGREES) {
    chemins.push(`/revision/${c.id}`);
    for (const m of c.matieres) chemins.push(`/lecons/${c.id}/${m.id}`);
  }
  return chemins;
}

const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function construireSitemap(): string {
  const urls = cheminsSitemap().map((p) => `  <url><loc>${echapper(p === "/" ? `${SITE_URL}/` : `${SITE_URL}${p}`)}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}
