// test/cartoni.peso.test.ts — il peso delle figure: appoggi, impronte, passo (bozza: la prende in carico la corsia testing).

import { describe, expect, it } from "vitest";
import { appoggi as rocco } from "../cartoni/cel/cast/rocco/appoggi";
import { appoggi as zara } from "../cartoni/cel/cast/zara/appoggi";
import { luogo as rivalba } from "../cartoni/cel/luoghi/rivalba/index";
import { passoZara } from "../cartoni/cel/cast/zara/posa";
import type { Appoggi, Attore, Fotogramma, Regia } from "../cartoni/cel/motore/contratti";
import { LUCI } from "../cartoni/cel/motore/luci";
import { type Terreno, conPeso, malferme, scivolate, sporgenze } from "../cartoni/cel/motore/peso";
import { DISEGNI, fotogrammaA } from "../cartoni/cel/motore/ripresa";
import { affonda } from "../cartoni/cel/motore/terreno";

/** Due zampe che si alternano: a passo giusto, mezzo giro porta avanti di 100. */
const bipede: Appoggi = ({ x, y, s }, posa) =>
  [0, Math.PI].map((sfasa, n) => {
    const u = ((((posa.passo ?? 0) + sfasa) / (2 * Math.PI)) % 1 + 1) % 1;
    const regge = u < 0.5;
    return { zampa: `z${n}`, x: x + (regge ? 50 - u * 200 : -50 + (u - 0.5) * 200) * s, y, r: 20, carico: regge ? 1 : 0 };
  });
const T: Terreno = {
  piedi: { tizio: { appoggi: bipede, scala: 1 } },
  terra: { piano: () => 1000, salita: (x) => 1000 - x * 0.1 },
};
const S = { id: "sXX", durata: 3, voci: [] };
/** cammina a 200 px al secondo, col passo `ritmo` volte quello giusto */
const cammina = (ritmo: number, altro: Partial<Attore> = {}, luogo = "piano"): Regia => ({
  luogo,
  tagli: [{ fino: 99 }],
  camera: () => ({ x: 300, y: 900, z: 1 }),
  luce: () => LUCI.giorno,
  attori: (i): Attore[] => [{ chi: "tizio", x: i.t * 200, y: 1000, posa: { passo: 0.1 + i.t * 2 * Math.PI * ritmo }, ...altro }],
});
const N = S.durata * DISEGNI;
const peggio = (r: Regia, corrette: boolean) => Math.max(0, ...scivolate(r, S, T, corrette, 0).map((v) => v.px));

describe("cartoni — il peso", () => {
  it("chi va al passo giusto non scivola; chi pattina sì, e la correzione lo ferma senza cambiargli strada", () => {
    expect(peggio(cammina(1), false)).toBeLessThanOrEqual(1);
    const r = cammina(0.7);
    expect(peggio(r, false)).toBeGreaterThan(20);
    expect(peggio(r, true)).toBeLessThan(peggio(r, false) / 3);
    conPeso(r, S, T, 0, N).forEach((f, k) => expect(f.attori[0].x).toBe(fotogrammaA(r, S, k / DISEGNI).attori[0].x));
  });

  it("un fotogramma è lo stesso da qualunque punto si cominci, ed è fatto solo di dati", () => {
    const r = cammina(0.7);
    const tutti = conPeso(r, S, T, 0, N);
    // il passo si corregge guardando la scena fin lì: a parità di fine, l'inizio non conta
    expect(conPeso(r, S, T, 40, N)).toEqual(tutti.slice(40));
    expect(JSON.parse(JSON.stringify(tutti[40]))).toEqual(tutti[40]);
  });

  it("le impronte restano dietro, e crescono camminando", () => {
    const ff = conPeso(cammina(1), S, T, 0, N);
    expect(ff[0].peso?.orme).toEqual([]);
    expect(ff[N - 1].peso!.orme.length).toBeGreaterThan(ff[20].peso!.orme.length);
    for (const o of ff[N - 1].peso!.orme) expect(o.x).toBeLessThan(ff[N - 1].attori[0].x + 60);
  });

  it("chi vola o sta nell'acqua non pesa, e `appoggia` ha l'ultima parola", () => {
    const aTerra = (a: Partial<Attore>) => conPeso(cammina(1, a), S, T, 0, 1)[0].peso!.figure[0].aTerra;
    expect(aTerra({})).toBe(true);
    expect(aTerra({ y: 500 })).toBe(false);
    expect(aTerra({ finoA: 980 })).toBe(false);
    expect(aTerra({ y: 500, appoggia: true })).toBe(true);
    expect(aTerra({ appoggia: false })).toBe(false);
  });

  it("chi viene avanti sul suolo resta a terra per tutta la strada; nell'acqua profonda e in alto no", () => {
    const pesi = (y: (t: number) => number, posa = {}) =>
      conPeso({ ...cammina(1), attori: (i): Attore[] => [{ chi: "tizio", x: i.t * 200, y: y(i.t), posa: { passo: 1, ...posa } }] }, S, T, 0, N).map((f) => f.peso!.figure[0].aTerra);
    // si avvicina a noi camminando: nessun fotogramma perde l'ombra
    expect(pesi((t) => 1130 + 30 * t).every(Boolean)).toBe(true);
    expect(pesi(() => 1200, { acqua: 90 }).some(Boolean)).toBe(false);
    expect(pesi(() => 800).some(Boolean)).toBe(false);
    expect(pesi(() => 1400).some(Boolean)).toBe(false);
  });

  it("dove il suolo ha un bordo, la prova dice chi ci mette una zampa oltre", () => {
    const r = cammina(1);
    const oltre = (y: number) => sporgenze(conPeso(r, S, T, 0, N), r, { ...T, orlo: { piano: () => y } });
    expect(oltre(1040)).toEqual([]);
    expect(oltre(960).every((v) => v.chi === "tizio" && v.px > 8)).toBe(true);
    expect(oltre(960).length).toBeGreaterThan(0);
    expect(sporgenze(conPeso(r, S, T, 0, N), r, T)).toEqual([]);
  });

  it("in salita le zampe seguono il terreno", () => {
    expect(conPeso(cammina(1, {}, "salita"), S, T, 0, 1)[0].peso!.figure[0].inclina).toBeCloseTo(-0.1);
  });

  it.each([["rocco", rocco], ["zara", zara]] as const)("%s: quattro zampe col loro nome, a terra vicino a dove sta", (_, appoggi) => {
    const zampe = appoggi({ x: 1000, y: 1000, s: 1.5, t: 0 }, { inPiedi: 1 } as never).filter((q) => q.zampa);
    expect(new Set(zampe.map((q) => q.zampa)).size).toBe(4);
    for (const q of zampe) {
      expect([q.x, q.y, q.r, q.carico].every(Number.isFinite)).toBe(true);
      expect(Math.abs(q.y - 1000)).toBeLessThan(150);
      expect(q.carico).toBeGreaterThan(0.5);
    }
  });

  it("la zampa affonda in neve, fango e acqua, non sul duro; e il taglio è fatto di numeri veri", () => {
    const zampe = rocco({ x: 0, y: 0, s: 1.65, t: 0 }, { yaw: 1.1 } as never);
    const tagli = (tipo: "neve" | "fango" | "acqua" | "duro" | "erba") => {
      const punti: number[][] = [];
      const tela = new Proxy({}, { get: (_, k) => (...v: number[]) => void (k === "lineTo" && punti.push(v)), set: () => true });
      affonda(tela as CanvasRenderingContext2D, zampe, () => ({ tipo }));
      return punti;
    };
    for (const tipo of ["neve", "fango", "acqua"] as const) {
      expect(tagli(tipo).length, tipo).toBeGreaterThan(20);
      expect(tagli(tipo).flat().every(Number.isFinite), tipo).toBe(true);
    }
    expect([...tagli("duro"), ...tagli("erba")]).toEqual([]);
  });
});

describe("cartoni — le zampe sul terreno", () => {
  // Zara dalla passerella ai massi, fino oltre quello alto
  const R = { id: "sYY", durata: 14, voci: [] };
  const V = 190;
  const T2: Terreno = { piedi: { zara: { appoggi: zara as Appoggi, scala: 1.5 } }, terra: { rivalba: rivalba.terra }, tratti: { rivalba: rivalba.tratti } };
  const strada = (terreno: boolean): Regia => ({
    luogo: "rivalba",
    peso: true,
    terreno,
    tagli: [{ fino: 99 }],
    camera: () => ({ x: 2000, y: 900, z: 1 }),
    luce: () => LUCI.giorno,
    attori: ({ t }): Attore[] => [{ chi: "zara", x: 1000 + V * t, y: rivalba.terra(1000 + V * t), posa: { inPiedi: 1, yaw: 1.2, passo: passoZara((V * t) / Math.sin(1.2)) + 0.01 } as Attore["posa"] }],
  });
  const fine = R.durata * DISEGNI;

  it("sui massi nessuna zampa scivola, si stacca o regge sul vuoto, e la strada resta della regia", () => {
    const r = strada(true);
    const ff = conPeso(r, R, T2, 0, fine);
    expect(malferme(ff, r, T2)).toEqual([]);
    ff.forEach((f, k) => expect(f.attori[0].x).toBeCloseTo(1000 + (V * k) / DISEGNI, 6));
    // il corpo non vola: da un disegno all'altro sale e scende di poco
    ff.slice(1).forEach((f, k) => expect(Math.abs(f.attori[0].y - ff[k].attori[0].y)).toBeLessThan(20));
  });

  it("chi si volta e torna indietro nello stesso taglio riporta le zampe sotto di sé", () => {
    const yaw = (t: number) => 1.2 - 2.4 * Math.min(1, Math.max(0, (t - 2.5) / 0.6));
    const via = (t: number) => V * Math.min(t, 2.5) - V * Math.max(0, t - 3.1);
    const fatta = (t: number) => V * Math.min(t, 2.5) + V * Math.max(0, t - 3.1);
    const r: Regia = {
      ...strada(true),
      attori: ({ t }): Attore[] => [{ chi: "zara", x: 700 + via(t), y: 1000, posa: { inPiedi: 1, yaw: yaw(t), passo: passoZara(fatta(t) / Math.sin(1.2)) + 0.01 } as Attore["posa"] }],
    };
    const piano: Terreno = { ...T2, terra: { rivalba: () => 1000 }, tratti: {} };
    const centro = (f: Fotogramma) => {
      const L = f.peso!.figure[0].appoggi!.filter((q) => q.zampa);
      return L.reduce((m, q) => m + q.x, 0) / L.length - f.attori[0].x;
    };
    const libere = conPeso({ ...r, terreno: false }, R, piano, 0, fine);
    conPeso(r, R, piano, 0, fine).forEach((f, k) => expect(Math.abs(centro(f) - centro(libere[k]))).toBeLessThan(45));
  });

  it("la prova si accorge di una zampa tolta dal suo posto", () => {
    const r = strada(true);
    const ff = conPeso(r, R, T2, 0, fine).map((f, k) => (k < 100 || k > 110 ? f : { ...f, attori: f.attori.map((a) => ({ ...a, y: a.y - 30 })) }));
    expect(malferme(ff, r, T2).map((v) => v.che)).toContain("stacca");
  });

  it("sale una scala, una pedata per volta", () => {
    const scala = (x: number) => 1000 - 30 * Math.max(0, Math.min(12, Math.floor((x - 1500) / 120) + 1));
    const tratti = [{ da: -1e5, a: 1500 }, ...Array.from({ length: 11 }, (_, k) => ({ da: 1500 + k * 120, a: 1620 + k * 120 })), { da: 2820, a: 1e5 }];
    const S3: Terreno = { ...T2, terra: { rivalba: scala }, tratti: { rivalba: tratti } };
    const r = strada(true);
    const ff = conPeso({ ...r, attori: (i) => r.attori(i).map((q) => ({ ...q, y: scala(q.x) })) }, R, S3, 0, fine);
    expect(malferme(ff, r, S3)).toEqual([]);
    ff.slice(1).forEach((f, k) => expect(Math.abs(f.attori[0].y - ff[k].attori[0].y)).toBeLessThan(10));
  });

  it("un pezzo della scena è uguale alla scena intera, ed è fatto solo di dati", () => {
    const tutti = conPeso(strada(true), R, T2, 0, fine);
    expect(conPeso(strada(true), R, T2, 120, 200)).toEqual(tutti.slice(120, 200));
    expect(JSON.parse(JSON.stringify(tutti[150]))).toEqual(tutti[150]);
  });

  it("spento, non lascia traccia", () => {
    for (const f of conPeso(strada(false), R, T2, 0, 48)) {
      expect(f.peso).not.toHaveProperty("terreno");
      expect(f.attori[0].posa).not.toHaveProperty("piante");
    }
  });
});
