import { describe, expect, it } from "vitest";
import { validerDemandeIA } from "@/lib/ia-validation";

describe("demande à l'Espace IA", () => {
  it("accepte une question simple", () => {
    const d = validerDemandeIA({ messages: [{ role: "user", texte: "  Aide-moi  " }], classe: "3e" });
    expect(d.messages[0]?.texte).toBe("Aide-moi");
  });
  it("refuse une conversation qui ne finit pas par l'élève ou une pièce non autorisée", () => {
    expect(() => validerDemandeIA({ messages: [{ role: "model", texte: "Bonjour" }] })).toThrow();
    expect(() => validerDemandeIA({ messages: [{ role: "user", texte: "x", pieces: [{ mime: "application/zip", data: "AAAA" }] }] })).toThrow();
  });
  it("ne garde les fichiers que sur le dernier message", () => {
    const p = { mime: "image/jpeg", data: "AAAA" };
    const d = validerDemandeIA({ messages: [{ role: "user", texte: "a", pieces: [p] }, { role: "model", texte: "b" }, { role: "user", texte: "c" }] });
    expect(d.messages[0]?.pieces).toHaveLength(0);
  });
});
