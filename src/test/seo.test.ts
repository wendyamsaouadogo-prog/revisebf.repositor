import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { cheminsSitemap, construireSitemap } from "@/lib/sitemap";
import { SITE_URL } from "@/lib/seo";

const PRIVE = ["/auth", "/compte", "/confirmation", "/reset-password", "/mot-de-passe-oublie", "/parametres", "/progression", "/quiz", "/duel", "/abonnement", "/espace-ia", "/sujets", "/cours", "/admin-access"];

describe("SEO", () => {
  it("le fichier public/sitemap.xml est à jour (sinon : npm run sitemap)", () => {
    const fichier = readFileSync(resolve(process.cwd(), "public/sitemap.xml"), "utf8");
    expect(fichier).toBe(construireSitemap());
  });

  it("le sitemap ne contient que des pages publiques qui existent", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const chemins = cheminsSitemap();
    expect(new Set(chemins).size).toBe(chemins.length);
    for (const c of chemins) {
      expect(PRIVE.some((p) => c === p || c.startsWith(`${p}/`))).toBe(false);
      expect(router.matchRoutes(c).at(-1)?.routeId, c).not.toBe(rootRouteId);
    }
    expect(construireSitemap()).toContain(`<loc>${SITE_URL}/</loc>`);
  });

  it("robots.txt déclare le sitemap et n'interdit pas le site entier", () => {
    const r = readFileSync(resolve(process.cwd(), "public/robots.txt"), "utf8");
    expect(r).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    expect(r).not.toMatch(/^Disallow:\s*\/\s*$/m);
  });
});
