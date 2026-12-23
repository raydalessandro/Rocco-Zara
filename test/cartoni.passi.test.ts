// test/cartoni.passi.test.ts — i passi suonano quando la zampa tocca terra (bozza: la prende in carico la corsia testing).

import { describe, expect, it } from "vitest";
import { effetto } from "../cartoni/audio/effetti";
import { Bus } from "../cartoni/audio/sintesi";
import type { Appoggi, Regia } from "../cartoni/cel/motore/contratti";
import { LUCI } from "../cartoni/cel/motore/luci";
import { colpi } from "../cartoni/cel/motore/passi";
import { FPS, fotogrammaA } from "../cartoni/cel/motore/ripresa";

/** Una zampa sola, che tocca terra a ogni mezzo secondo tondo. */
const appoggi: Appoggi = ({ t }) => [{ zampa: "as", x: 0, y: 0, r: 1, carico: t % 0.5 < 0.25 ? 1 : 0 }];
const piedi = { passo: { appoggi, scala: 1 } };
const regia = (attori: Regia["attori"], tagli: Regia["tagli"] = [{ fino: 99 }]): Regia => ({ luogo: "prova", tagli, camera: () => ({ x: 0, y: 0, z: 1 }), luce: () => LUCI.giorno, attori });
const lui = [{ chi: "passo", x: 0, y: 0, posa: {} }];
const conta = (r: Regia, s = { t: 0.2, durata: 3, ritmo: 4 }) =>
  colpi(s, Array.from({ length: 4 * FPS }, (_, k) => fotogrammaA(r, { id: "s", durata: 4, voci: [] }, k / FPS)), r, "passo", piedi);

describe("cel · i passi", () => {
  it("ogni colpo cade quando la zampa tocca, a meno di un fotogramma", () => {
    const c = conta(regia(() => lui))!;
    expect(c).toHaveLength(6);
    c.forEach((x, k) => expect(Math.abs(0.2 + x - (k + 1) * 0.5)).toBeLessThan(1 / FPS));
  });

  it("chi non si vede camminare tiene il ritmo del copione: del tutto, o solo nel taglio in cui manca", () => {
    expect(conta(regia(() => []))).toBeUndefined();
    const c = conta(regia(({ taglio }) => (taglio.n ? lui : []), [{ fino: 1.2 }, { fino: 99 }]))!.map((x) => x + 0.2);
    expect(c.filter((t) => t < 1.2)).toHaveLength(4);
    expect(c.filter((t) => t >= 1.2)).toHaveLength(4);
  });

  it("il suono parte ai colpi dati; senza colpi è quello di sempre", () => {
    const parte = (colpi?: number[]) => {
      const b = new Bus(3);
      effetto(b, "passi", 0.5, 1, 2, 1, colpi);
      return Array.from(b.l);
    };
    const forte = (x: number[], da: number, a: number) => Math.max(...x.slice(da * 48000, a * 48000).map(Math.abs));
    const con = parte([1]);
    expect(forte(con, 0, 1.49)).toBe(0);
    expect(forte(con, 1.5, 1.8)).toBeGreaterThan(0);
    expect(forte(parte(), 0.45, 0.8)).toBeGreaterThan(0);
  });
});
