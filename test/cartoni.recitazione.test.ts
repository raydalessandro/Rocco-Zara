// test/cartoni.recitazione.test.ts — la recitazione dei volti (bozza: la prende in carico la corsia testing).

import { describe, expect, it } from "vitest";
import type { Attore, Istante, PosaBase, Regia } from "../cartoni/cel/motore/contratti";
import { LUCI } from "../cartoni/cel/motore/luci";
import { palpebra } from "../cartoni/cel/motore/inchiostro";
import { rampa } from "../cartoni/cel/motore/numeri";
import { FPS, type Scena, difetti, fotogrammaA } from "../cartoni/cel/motore/ripresa";
import { type Nota, quando, recita } from "../cartoni/cel/recitazione";
import { GESTI, gesto } from "../cartoni/cel/recitazione/gesti";

const voce = (chi: string, da: number, testo: string) => ({ chi, testo, durata: 1, da, clip: { testo, durata: 1, file: "", bocca: "0088888888888888888888800" } });
const S = { id: "sXX", durata: 9, voci: [voce("tizio", 1, "Ciao, come stai oggi?"), voce("caio", 4, "Benissimo, grazie")] } satisfies Pick<Scena, "id" | "durata" | "voci">;
const posa = (i: Istante, chi: string): PosaBase => ({ yaw: 0.6, testaYaw: rampa(i.t, 6, 6.6), testaPitch: 0, gx: rampa(i.t, 6, 6.4), gy: 0, chiuso: 0.04, sorriso: 0.2, orecchie: [0, 0], bocca: i.bocca(chi) });
const BASE: Regia = {
  luogo: "x",
  tagli: [{ fino: 5 }, { fino: 99 }],
  camera: () => ({ x: 0, y: 0, z: 1 }),
  luce: () => LUCI.giorno,
  attori: (i): Attore[] => ["tizio", "caio"].map((chi, n) => ({ chi, x: n * 500 + i.t, y: 7, posa: posa(i, chi) })),
};
const di = (r: Regia, chi: string, t: number): PosaBase => fotogrammaA(r, S, t).attori.find((a) => a.chi === chi)!.posa;
const tempi = Array.from({ length: S.durata * FPS }, (_, k) => k / FPS);

describe("cel · la recitazione", () => {
  it("è pura: conta l'istante, non l'ordine in cui lo si chiede", () => {
    const r = recita(BASE);
    const avanti = tempi.map((t) => fotogrammaA(r, S, t));
    const altra = recita(BASE);
    const indietro = [...tempi].reverse().map((t) => fotogrammaA(altra, S, t)).reverse();
    expect(indietro).toEqual(avanti);
    expect(JSON.parse(JSON.stringify(avanti[30]))).toEqual(avanti[30]);
    expect(difetti(r, S)).toEqual([]);
  });

  it("non tocca dove stanno, il corpo e la bocca che segue la voce", () => {
    const r = recita(BASE);
    for (const t of tempi) {
      const [a, b] = [fotogrammaA(BASE, S, t), fotogrammaA(r, S, t)];
      b.attori.forEach((x, n) => {
        expect([x.x, x.y, x.posa.yaw, x.posa.bocca]).toEqual([a.attori[n].x, a.attori[n].y, a.attori[n].posa.yaw, a.attori[n].posa.bocca]);
      });
      expect(b.camera).toEqual(a.camera);
    }
  });

  it("con vita 0 e senza gesti la posa resta quella della regia", () => {
    const r = recita(BASE, { vita: 0 });
    for (const t of tempi) expect(di(r, "tizio", t)).toMatchObject(di(BASE, "tizio", t));
  });

  it("chi ascolta reagisce dopo che la battuta è cominciata, e capisce dopo che è finita", () => {
    const r = recita(BASE);
    const su = (t: number) => di(r, "caio", t).ciglio![0];
    expect(su(1.05)).toBeCloseTo(0, 1);
    expect(su(1.7)).toBeGreaterThan(0.4);
    expect(di(r, "caio", 2.8).strizza!).toBeGreaterThan(0.1);
  });

  it("gli occhi arrivano prima della testa; oltre lo stacco non si guarda", () => {
    const visti: number[] = [];
    const spia: Regia = { ...BASE, attori: (i) => (visti.push(i.taglio.n * 100 + i.q), BASE.attori(i)) };
    const f = (r: Regia) => tempi.filter((t) => t > 6 && t < 6.4).reduce((s, t) => s + di(r, "tizio", t).gx!, 0);
    expect(f(recita(BASE))).not.toBe(f(BASE));
    fotogrammaA(recita(spia), S, 4.95);
    expect(Math.max(...visti)).toBeLessThanOrEqual(5);
  });

  it("le ciglia battono, ma mai mentre si parla né tutti insieme", () => {
    const r = recita(BASE);
    const chiusi = tempi.map((t) => ["tizio", "caio"].map((c) => di(r, c, t).chiuso! > 0.7));
    expect(chiusi.some(([a, b]) => a || b)).toBe(true);
    expect(chiusi.some(([a, b]) => a && b)).toBe(false);
    for (const [n, v] of S.voci.entries()) tempi.forEach((t, k) => t > v.da && t < v.da + 1 && expect(chiusi[k][n]).toBe(false));
  });

  it("chi ha gli occhi chiusi li tiene chiusi", () => {
    const dorme: Regia = { ...BASE, attori: (i) => BASE.attori(i).map((a) => ({ ...a, posa: { ...a.posa, chiuso: 1 } })) };
    for (const t of tempi) expect(di(recita(dorme), "caio", t).chiuso).toBe(1);
  });

  it("i gesti si agganciano alle parole; una parola che non c'è è un errore", () => {
    const battute = fotogrammaBattute();
    expect(quando(battute, "come")).toBeCloseTo(1 + 6 / 21);
    expect(() => quando(battute, "addio")).toThrow(/addio/);
    const nota: Nota = { chi: "caio", gesto: "dubbio", su: "oggi", dopo: 0.3 };
    const [con, senza] = [recita(BASE, { gesti: [nota], vita: 0 }), recita(BASE, { vita: 0 })];
    expect(di(con, "caio", 1.5)).toEqual(di(senza, "caio", 1.5));
    expect(di(con, "caio", 2.9).ciglio).not.toEqual(di(senza, "caio", 2.9).ciglio);
    expect(di(con, "tizio", 2.9)).toEqual(di(senza, "tizio", 2.9));
  });

  it("ogni gesto entra ed esce piano, e resta piccolo", () => {
    for (const [nome, g] of Object.entries(GESTI)) {
      const n = nome as keyof typeof GESTI;
      expect(gesto(n, 0)).toBeNull();
      expect(gesto(n, g.dura)).toBeNull();
      for (const s of [0.004, g.dura - 0.004]) for (const v of Object.values(gesto(n, s)!)) expect(Math.abs(v), nome).toBeLessThan(0.08);
      for (let s = 0.05; s < g.dura; s += 0.05) expect(Math.abs(gesto(n, s)!.testaPitch ?? 0), nome).toBeLessThan(0.16);
    }
  });

  it("un occhio socchiuso tenuto non è cattivo: la palpebra resta ad arco e scende di fuori, con la rabbia no", () => {
    for (const c of [0.35, 0.45, 0.55, 0.65]) {
      expect(palpebra(-1, c) - palpebra(0, c), `naso ${c}`).toBeGreaterThan(0.1);
      expect(palpebra(1, c), `fuori ${c}`).toBeGreaterThan(palpebra(-1, c));
      expect(palpebra(1, c, 0.7), `rabbia ${c}`).toBeLessThan(palpebra(-1, c, 0.7));
    }
    const chiusa: Regia = { ...BASE, attori: (i) => BASE.attori(i).map((a) => ({ ...a, posa: { ...a.posa, chiuso: 0.45 } })) };
    const nota: Nota = { chi: "tizio", gesto: "tenerezza", su: "Ciao" };
    for (const t of tempi) expect(di(recita(chiusa, { gesti: [nota] }), "tizio", t).strizza ?? 0).toBeLessThan(0.3);
  });
});

function fotogrammaBattute() {
  return S.voci.map((v) => ({ chi: v.chi, testo: v.testo, da: v.da, a: v.da + v.durata }));
}
