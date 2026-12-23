// test/cartoni.salto.test.ts — il salto che pesa e la coda che resta indietro (bozza: la prende in carico la corsia testing).

import { describe, expect, it } from "vitest";
import { molle } from "../cartoni/cel/cast/zara/molle";
import { scheletro } from "../cartoni/cel/cast/zara/scheletro";
import type { Fotogramma, Molle, Regia } from "../cartoni/cel/motore/contratti";
import { MEMORIA, type Molli, PESI, conInerzia, ritardo } from "../cartoni/cel/motore/inerzia";
import { LUCI } from "../cartoni/cel/motore/luci";
import { FPS, fotogrammaA } from "../cartoni/cel/motore/ripresa";
import { type Salto, salta, volo } from "../cartoni/cel/motore/salto";
import { scena } from "../cartoni/cel/prove/salto";

const S: Salto = { stacco: 2, da: { x: 100, y: 1240 }, a: { x: 500, y: 1100 }, alto: 90 };

describe("cel · il salto", () => {
  it("parte e arriva dove deve, e in cima è a `alto` sopra il punto più alto", () => {
    const { su, tutto } = volo(S);
    expect(salta(1.9, S)).toMatchObject({ x: 100, y: 1240, inAria: false });
    expect(salta(2 + tutto, S)).toMatchObject({ x: 500, y: 1100, inAria: false });
    expect(salta(2 + su, S).y).toBeCloseTo(1100 - 90, 6);
    expect(salta(2 + su, S).inAria).toBe(true);
  });

  it("si raccoglie prima, assorbe dopo, e in volo non è né l'uno né l'altro", () => {
    const { tutto } = volo(S);
    expect(salta(1, S)).toMatchObject({ carica: 0, assorbe: 0 });
    expect(salta(1.88, S).carica).toBeGreaterThan(0.9);
    expect(salta(2 + tutto / 2, S)).toMatchObject({ carica: 0, assorbe: 0 });
    expect(salta(2 + tutto + 0.13, S).assorbe).toBeGreaterThan(0.5);
    expect(salta(2 + tutto + 0.7, S).assorbe).toBe(0);
  });

  it("non ha scalini: tra due disegni vicini il corpo si sposta e si piega poco", () => {
    for (let k = 0; k < 4 * FPS; k++) {
      const [a, b] = [salta(k / FPS, S), salta((k + 1) / FPS, S)];
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(50);
      expect(Math.abs(a.assorbe - b.assorbe)).toBeLessThan(0.45);
    }
  });
});

const punto: Molle = ({ x, y }) => [[x, y]];
const M: Molli = { sasso: { molle: punto, scala: 1 } };
const regia = (x: (t: number) => number, tagli: Regia["tagli"] = [{ fino: 99 }]): Regia => ({
  luogo: "prova",
  tagli,
  camera: () => ({ x: 0, y: 0, z: 1 }),
  luce: () => LUCI.giorno,
  attori: ({ t }) => [{ chi: "sasso", x: x(t), y: 0, posa: {} }],
});
const gira = (r: Regia, da = 0, a = 3 * FPS): Fotogramma[] => Array.from({ length: a - da }, (_, k) => fotogrammaA(r, { id: "s", durata: 3, voci: [] }, (da + k) / FPS));
const tira = (ff: Fotogramma[]) => ff.map((f) => (f.attori[0].posa.tira as number[][])[0][0]);
const strappo = (t: number) => (t < 1.5 ? 0 : 400 * (t - 1.5));

describe("cel · l'inerzia", () => {
  it("chi sta fermo o va dritto non tira niente", () => {
    expect(PESI.reduce((s, p) => s + p, 0)).toBeCloseTo(1, 9);
    expect(PESI.reduce((s, p, m) => s + p * m, 0)).toBeCloseTo(0, 9);
    for (const r of [regia(() => 300), regia((t) => 700 * t)]) for (const v of tira(conInerzia(gira(r), r, M))) expect(Math.abs(v)).toBeLessThan(1e-6);
    expect(ritardo([[[5, 7]]])[0].map((v) => Math.abs(v) < 1e-9)).toEqual([true, true]);
  });

  it("a uno strappo resta indietro, poi si riassesta", () => {
    const r = regia(strappo);
    const v = tira(conInerzia(gira(r), r, M));
    expect(Math.min(...v)).toBeLessThan(-10);
    expect(Math.abs(v[v.length - 1])).toBeLessThan(3);
  });

  it("un secondo girato da solo è uguale a quello girato con tutti gli altri", () => {
    const r = regia(strappo);
    const tutto = conInerzia(gira(r), r, M);
    const da = 45;
    const pezzo = conInerzia(gira(r, da - MEMORIA, da + 10), r, M).slice(MEMORIA);
    tira(pezzo).forEach((v, k) => expect(v).toBeCloseTo(tira(tutto)[da + k], 6));
  });

  it("uno stacco non è uno strappo", () => {
    const tagli = [{ fino: 1.5 }, { fino: 99 }];
    const r = regia((t) => (t < 1.5 ? 0 : 900), tagli);
    for (const v of tira(conInerzia(gira(r), r, M))) expect(Math.abs(v)).toBeLessThan(1e-6);
  });

  it("la coda di Zara resta lunga uguale e non si ribalta, anche tirata forte", () => {
    const lunghe = (tiro?: number) => {
      const c = scheletro({ inPiedi: 1, yaw: 1.2, coda: 0.5, tira: tiro === undefined ? undefined : Array.from({ length: 7 }, () => [0, tiro]) }, 1).coda;
      return c.slice(1).map((q, i) => Math.hypot(q[0] - c[i][0], q[1] - c[i][1], q[2] - c[i][2]));
    };
    lunghe(-300).forEach((l, i) => expect(l).toBeCloseTo(lunghe()[i], 1));
    const { regia: r, durata } = scena(true);
    const ff = Array.from({ length: durata * FPS }, (_, k) => fotogrammaA(r, { id: "s", durata, voci: [] }, k / FPS));
    const punte = conInerzia(ff, r, { zara: { molle, scala: 1.5 } }).map((f) => {
      const a = f.attori.find((q) => q.chi === "zara")!;
      const c = scheletro(a.posa, f.q).coda;
      return c[c.length - 1];
    });
    for (let k = 1; k < punte.length; k++) expect(Math.hypot(punte[k][0] - punte[k - 1][0], punte[k][1] - punte[k - 1][1])).toBeLessThan(45);
  });
});
