// Réglages SEO communs à tout le site.
// SITE_URL = adresse principale du site, SANS "/" final. L'adresse https://revisebf.me redirige aujourd'hui vers
// https://www.revisebf.me : c'est donc cette dernière qui sert de référence (canonical, sitemap, images de partage).
// Si tu changes d'adresse principale un jour, modifie cette seule ligne puis relance : npm run sitemap
export const SITE_URL = "https://www.revisebf.me";
export const SITE_NAME = "RéviseBF";
export const OG_IMAGE = `${SITE_URL}/og-image-v2.png`;
export const OG_IMAGE_ALT = "RéviseBF — révision scolaire de la 6e à la Terminale au Burkina Faso";

/** Balise à ajouter aux pages privées ou sans contenu public : Google ne les met pas dans ses résultats. */
export const NOINDEX = { name: "robots", content: "noindex, nofollow" } as const;

/** title, description, adresse canonique et aperçu de partage d'une page publique. */
export function seoPage({ title, description, path, ogTitle }: { title: string; description: string; path: string; ogTitle?: string }) {
  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  const og = ogTitle ?? title;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: og },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: og },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
