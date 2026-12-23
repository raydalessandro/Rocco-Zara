// test/cartoni.inquadrature.test.ts — la grammatica delle inquadrature (bozza: la prende in carico la corsia testing).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { EMOZIONI, type Emozione, type Testa, quadro, taglio } from "../cartoni/cel/inquadrature";

const ROOT = join(__dirname, "..");
const leggi = (f: string) => readFileSync(join(ROOT, f), "utf8");
const nomi = Object.keys(EMOZIONI) as Emozione[];
const A: Testa = { x: 1500, y: 900, h: 200 };
const B: Testa = { x: 2100, y: 800, h: 400 };
/** dove cade una testa nel quadro, a metà del movimento */
const nelQuadro = (t: Testa, q: ReturnType<typeof quadro>) => {
  const [x, y, z] = q.da.map((v, k) => (v + q.a[k]) / 2);
  return { u: 0.5 + ((t.x - x) * z) / 1920, v: 0.5 + ((t.y - y) * z) / 1080 };
};

describe("cartoni — la grammatica delle inquadrature", () => {
  it("ogni emozione dà numeri veri, e in due le teste stanno dentro il quadro", () => {
    for (const e of nomi) {
      const q = quadro(e, [A, B]);
      expect([...q.da, ...q.a].every(Number.isFinite), e).toBe(true);
      for (const t of [A, B]) {
        const { u, v } = nelQuadro(t, q);
        expect(Math.min(u, v), e).toBeGreaterThan(0.02);
        expect(Math.max(u, v), e).toBeLessThan(0.98);
      }
    }
  });

  it("chi si vergogna guarda il bordo vicino, da tutte e due le parti", () => {
    expect(nelQuadro(A, quadro("vergogna", [A], { verso: 1 })).u).toBeGreaterThan(0.65);
    expect(nelQuadro(A, quadro("vergogna", [A], { verso: -1 })).u).toBeLessThan(0.35);
  });

  it("la camera non esce dalla tela del luogo", () => {
    const misura = { w: 3000, h: 1600, zMin: 0.7 };
    for (const e of nomi)
      for (const [x, y, z] of (({ da, a }) => [da, a])(quadro(e, [{ x: 40, y: 60, h: 200 }], { misura }))) {
        expect(z).toBeGreaterThanOrEqual(0.7);
        expect(x - 960 / z).toBeGreaterThanOrEqual(-0.001);
        expect(y - 540 / z).toBeGreaterThanOrEqual(-0.001);
      }
  });

  it("il taglio porta il fuoco del suo quadro", () => {
    expect(taglio(quadro("sforzo", [A]), 3, { sfuma: 1 })).toEqual({ fino: 3, fuoco: "figure", sfuma: 1 });
  });

  it("il documento spiega tutte le emozioni, e solo quelle", () => {
    const scritte = [...leggi("docs/INQUADRATURE.md").matchAll(/^\| `(\w+)` \|/gm)].map((m) => m[1]);
    expect(scritte.sort()).toEqual([...nomi].sort());
  });

  it.each(["05", "06", "07", "08", "09", "10", "11", "12"])("ep%s: ogni inquadratura ha un'emozione dell'elenco", (n) => {
    const tabella = leggi(`cartoni/episodi/ep${n}/adattamento.md`).split("## Le inquadrature")[1].split("\n## ")[0];
    const righe = tabella.split("\n").filter((r) => /^\| s\d/.test(r));
    expect(righe.length).toBeGreaterThan(15);
    for (const r of righe) {
      const emozioni = /\*\*([\w → ]+)\*\* · /.exec(r.split("|")[9] ?? "")?.[1].split(" → ") ?? [];
      expect(emozioni.length, r).toBeGreaterThan(0);
      for (const e of emozioni) expect(nomi, r).toContain(e);
    }
  });
});
