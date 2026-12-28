import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { construireSommaire } from "@/lib/sommaire";

describe("Sommaire des leçons", () => {
  it("src/data/sommaire.ts est à jour (sinon : npm run build)", async () => {
    expect(readFileSync(resolve(process.cwd(), "src/data/sommaire.ts"), "utf8")).toBe(await construireSommaire());
  });
});
