// test/cartoni.vita.test.ts — la vita dietro le scene (cartoni/cel/vita): aggiunge solo cose lontane, e solo a chi la chiede.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Luogo, Regia } from "../cartoni/cel/motore/contratti";
import { LUCI } from "../cartoni/cel/motore/luci";
import { difetti, fotogrammaA } from "../cartoni/cel/motore/ripresa";
import { popola } from "../cartoni/cel/vita";
import { DIMORE } from "../cartoni/cel/vita/abitanti";

const CEL = join(__dirname, "../cartoni/cel");
const S = { id: "prova", durata: 24, voci: [] };
const regia = (luogo: string, altro: Partial<Regia> = {}): Regia => {
  const d = DIMORE[luogo];
  return { luogo, tagli: [{ fino: 99 }], camera: () => ({ x: d.cx, y: d.cy, z: d.z0 }), luce: () => LUCI.giorno, attori: () => [], ...altro };
};
const cose = (r: Regia, t = 5) => fotogrammaA(r, S, t).cose;

describe("cartoni — la vita negli ambienti", () => {
  it.each(Object.keys(DIMORE))("%s: gli abitanti stanno sul luogo vero, e ognuno si disegna una volta sola", async (nome) => {
    const { luogo } = (await import(`../cartoni/cel/luoghi/${nome}/index.ts`)) as { luogo: Luogo };
    const d = DIMORE[nome];
    expect([d.cx, d.cy, d.z0]).toEqual([luogo.misura.cx, luogo.misura.cy, luogo.misura.z0]);
    const R = popola(regia(nome));
    expect(difetti(R, S, 0.5)).toEqual([]);
    const viste = new Set<string>();
    for (let t = 0; t < S.durata; t += 0.25)
      for (const c of cose(R, t)) {
        viste.add(c.tipo);
        if (c.piano !== "lontano") continue;
        // la regola di palco.ts: dopo lo strato di prima, prima di quello dopo
        let p = 0;
        const volte = luogo.strati.filter((s) => { const si = c.p! >= p && c.p! < s.p; p = s.p; return si; }).length;
        expect([c.tipo, c.p, volte]).toEqual([c.tipo, c.p, 1]);
      }
    expect([...viste].sort()).toEqual([...new Set(d.chi.map((a) => `vita_${a.chi}`))].sort());
    for (const v of viste) expect(existsSync(join(CEL, "vita/inserti", `${v}.ts`))).toBe(true);
  });

  it("aggiunge solo cose, e le mette prima di quelle della scena", () => {
    const sua = { tipo: "barca", dati: {} };
    const senza = regia("rivalba", { cose: () => [sua] });
    const [a, b] = [fotogrammaA(senza, S, 5), fotogrammaA(popola(senza), S, 5)];
    expect({ ...b, cose: [] }).toEqual({ ...a, cose: [] });
    expect(b.cose.length).toBeGreaterThan(1);
    expect(b.cose.at(-1)).toEqual(sua);
    expect(fotogrammaA(popola(senza), S, 5)).toEqual(b);
  });

  it("nei primi piani, nella paura, col brutto tempo e nei luoghi che non conosce non c'è nessuno", () => {
    expect(cose(popola(regia("rivalba", { tagli: [{ fino: 99, fuoco: "figure" }] })))).toEqual([]);
    expect(cose(popola(regia("rivalba"), { emozione: "paura" }))).toEqual([]);
    expect(cose(popola(regia("rivalba"), { quanto: 0 }))).toEqual([]);
    for (const m of [{ pioggia: 0.5 }, { vento: 0.9 }, { piena: 0.5 }]) expect(cose(popola(regia("rivalba", { meteo: () => m })))).toEqual([]);
    expect(cose(popola({ ...regia("rivalba"), luogo: "un_altro" }))).toEqual([]);
  });

  it("con meno vita restano i primi; di notte solo il fumo e le foglie; `senza` toglie chi non serve", () => {
    const tutti = cose(popola(regia("rivalba"))).length;
    expect(cose(popola(regia("rivalba"), { quanto: 0.3 })).length).toBeLessThan(tutti);
    expect(new Set(cose(popola(regia("rivalba", { fondale: "notteLuna" }))).map((c) => c.tipo))).toEqual(new Set(["vita_fumo", "vita_foglie"]));
    expect(cose(popola(regia("rivalba"), { senza: ["barca"] })).some((c) => c.tipo === "vita_barca")).toBe(false);
  });

  it("segue il luogo del taglio, non quello della scena", () => {
    const R = popola(regia("rivalba", { tagli: [{ fino: 4 }, { fino: 99, luogo: "soglia" }] }));
    expect(cose(R, 8).some((c) => c.tipo === "vita_farfalle")).toBe(true);
    expect(cose(R, 8).some((c) => c.tipo === "vita_barca")).toBe(false);
  });
});
