import { describe, expect, it } from "vitest";
import { assemblerChapitresVideo, lireLienVideo, separerChapitresVideo } from "@/lib/cours";

describe("liens vidéo", () => {
  it("reconnaît une vidéo, un lien court, un short et une playlist YouTube", () => {
    expect(lireLienVideo("https://www.youtube.com/watch?v=dQw4w9WgXcQ")?.src).toContain("/embed/dQw4w9WgXcQ");
    expect(lireLienVideo("https://youtu.be/dQw4w9WgXcQ?t=10")?.fournisseur).toBe("youtube");
    expect(lireLienVideo("https://m.youtube.com/shorts/dQw4w9WgXcQ")?.genre).toBe("iframe");
    expect(lireLienVideo("https://www.youtube.com/playlist?list=PLabc123")?.src).toContain("videoseries?list=PLabc123");
    expect(lireLienVideo("n'importe quoi")).toBeNull();
  });
  it("repère l'identifiant de playlist (lien playlist ou vidéo dans une playlist)", () => {
    expect(lireLienVideo("https://www.youtube.com/playlist?list=PLabc123")?.playlistId).toBe("PLabc123");
    const l = lireLienVideo("https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabc123&index=2");
    expect(l?.playlistId).toBe("PLabc123");
    expect(l?.videoId).toBe("dQw4w9WgXcQ");
    expect(lireLienVideo("https://youtu.be/dQw4w9WgXcQ")?.playlistId).toBeUndefined();
  });
});

describe("chapitres de vidéo", () => {
  it("sépare la description et les chapitres", () => {
    const r = separerChapitresVideo("Cours sur les équations.\n\n00:00 Introduction\n2:15 - Les équations\n1:05:30 Exercice type");
    expect(r.description).toBe("Cours sur les équations.");
    expect(r.chapitres).toEqual([
      { debut: 0, titre: "Introduction" },
      { debut: 135, titre: "Les équations" },
      { debut: 3930, titre: "Exercice type" },
    ]);
  });
  it("assemble et refuse une ligne incomprise", () => {
    expect(assemblerChapitresVideo("Ma description", "0:00 Début\n3:20 Suite").contenu).toBe("Ma description\n\n00:00 Début\n03:20 Suite");
    expect(assemblerChapitresVideo("", "bonjour").erreur).toContain("Chapitre non compris");
    expect(assemblerChapitresVideo("", "").contenu).toBeNull();
  });
});
