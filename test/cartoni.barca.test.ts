// test/cartoni.barca.test.ts — chi è a bordo sta dentro la barca, da ogni direzione (bozza: la prende in carico la corsia testing).
//
// Il difetto visto in ep02 a 4:02: di spalle, a prua, il contorno della fiancata si ripiegava e il legno restava bucato.

import { describe, expect, it } from "vitest";
import { type DatiBarca, type Lato, barca, scafoDi } from "../cartoni/cel/inserti/barca/bordo";
import type { P } from "../cartoni/cel/motore/numeri";

const VERSI = Array.from({ length: 63 }, (_, i) => -3.1 + i * 0.1);
const LATI: readonly Lato[] = [-1, 1];
const b = (yaw: number) => barca({ x: 0, y: 0, t: 0, onda: 0, carico: 1, yaw });
const dati = (yaw: number) => b(yaw).davanti.dati as DatiBarca;

/** quante volte il contorno gira attorno al punto (come riempie il canvas: zero = vuoto) */
const giri = (Q: readonly P[], x: number, y: number) =>
  Q.reduce((n, p, i) => {
    const q = Q[(i + 1) % Q.length];
    const lato = (q[0] - p[0]) * (y - p[1]) - (x - p[0]) * (q[1] - p[1]);
    return n + (p[1] <= y && q[1] > y && lato > 0 ? 1 : p[1] > y && q[1] <= y && lato < 0 ? -1 : 0);
  }, 0);
const pieno = (QQ: readonly P[][], x: number, y: number) => QQ.reduce((n, Q) => n + giri(Q, x, y), 0) !== 0;

/** i punti sotto l'orlo che sta davanti, fino all'acqua, che il legno lascia scoperti */
function buchi(yaw: number, legno: readonly P[][]): number {
  const S = scafoDi(dati(yaw));
  let n = 0;
  for (const l of LATI) {
    const O = S.bordo(l);
    for (const k of [0.1, 0.35, 0.6, 0.85]) {
      const C = S.corso(l, k);
      for (let i = 0; i + 1 < O.length; i++) {
        // le fette quasi di taglio sono sottili come il contorno, che le copre
        if (!S.fuori(l, i) || Math.abs(O[i + 1][0] - O[i][0]) < 4) continue;
        const [x, y] = [(C[i][0] + C[i + 1][0]) / 2, (C[i][1] + C[i + 1][1]) / 2];
        if (y < 0 && !pieno(legno, x, y)) n++;
      }
    }
  }
  return n;
}

describe("cartoni — la barca", () => {
  it("davanti a chi è a bordo lo scafo non ha buchi, da nessuna direzione", () => {
    for (const yaw of VERSI) expect(buchi(yaw, scafoDi(dati(yaw)).riquadri()), `yaw ${yaw.toFixed(1)}`).toBe(0);
  });

  it("il controllo vede il difetto di prima: la fiancata in un contorno solo, di spalle, è bucata", () => {
    const S = scafoDi(dati(2.6));
    expect(buchi(2.6, [[...S.corso(S.vicina, 0), ...S.corso(S.vicina, 1).reverse()]])).toBeGreaterThan(0);
  });

  it("di spalle la punta della fiancata vicina sta dietro la gente; di fronte quella lontana sta davanti", () => {
    const punta = (yaw: number, l: Lato) => scafoDi(dati(yaw)).tratti(l, true).some(([, fine]) => fine === 34);
    for (const yaw of [2.6, -2.6]) expect(LATI.some((l) => punta(yaw, l)), `yaw ${yaw}`).toBe(false);
    for (const yaw of [0.5, -0.5]) expect(LATI.every((l) => punta(yaw, l)), `yaw ${yaw}`).toBe(true);
  });

  it("chi è a bordo si taglia sotto l'orlo e sopra l'acqua: non spunta di fianco allo scafo", () => {
    for (const yaw of VERSI) {
      const { finoA } = b(yaw).posto(0);
      expect(finoA, `yaw ${yaw.toFixed(1)}`).toBeLessThan(0);
      // sotto il taglio, nel mezzo della barca, c'è legno
      expect(pieno(legnoConPoppa(yaw), b(yaw).posto(0).x, finoA + 4), `yaw ${yaw.toFixed(1)}`).toBe(true);
    }
  });
});

/** il legno davanti, con lo specchio di poppa quando si vede da fuori */
function legnoConPoppa(yaw: number): P[][] {
  const S = scafoDi(dati(yaw));
  const Q = [S.bordo(-1)[0], S.bordo(1)[0], S.corso(1, 1)[0], S.corso(-1, 1)[0]];
  return S.viaDaNoi > 0.12 ? [...S.riquadri(), Q] : S.riquadri();
}
