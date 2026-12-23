// test/cartoni.sonde.test.ts — le sonde vedono uno scatto e tacciono su un movimento liscio (bozza: la prende in carico la corsia testing).

import { describe, expect, it } from "vitest";
import { punti as puntiRocco } from "../cartoni/cel/cast/rocco/punti";
import { punti as puntiZara } from "../cartoni/cel/cast/zara/punti";
import type { Punti, Regia } from "../cartoni/cel/motore/contratti";
import { LUCI } from "../cartoni/cel/motore/luci";
import { FPS, fotogrammaA } from "../cartoni/cel/motore/ripresa";
import { type Corpi, scatti } from "../cartoni/cel/motore/sonde";

const C: Corpi = { zara: { punti: puntiZara as Punti, scala: 1.5 }, rocco: { punti: puntiRocco as Punti, scala: 1.65 } };
const regia = (x: (t: number) => number, altro: Partial<Regia> = {}, chi = "sasso"): Regia => ({
  luogo: "prova",
  tagli: [{ fino: 99 }],
  camera: () => ({ x: 0, y: 0, z: 1 }),
  luce: () => LUCI.giorno,
  attori: ({ t }) => [{ chi, x: x(t), y: 0, posa: {} }],
  ...altro,
});
const sonda = (r: Regia) => scatti(Array.from({ length: 3 * FPS }, (_, k) => fotogrammaA(r, { id: "s", durata: 3, voci: [] }, k / FPS)), r, C);
const salta = (t: number) => (t < 1 ? 0 : 200);

describe("cel · le sonde", () => {
  it("chi si sposta di colpo si vede, una volta sola e all'istante giusto", () => {
    const v = sonda(regia(salta));
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ chi: "sasso", punto: "posto", px: 200 });
    expect(Math.abs(v[0].t - 1)).toBeLessThan(2 / FPS);
    expect(sonda(regia(salta))).toEqual(v);
  });

  it("un movimento veloce ma liscio non è uno scatto, e nemmeno uno stacco", () => {
    expect(sonda(regia((t) => 900 * t))).toEqual([]);
    expect(sonda(regia(salta, { tagli: [{ fino: 1 }, { fino: 99 }] }))).toEqual([]);
  });

  it("quello che conta è quanto salta a schermo: con la camera stretta si vede anche un salto piccolo", () => {
    const poco = (t: number) => salta(t) / 10;
    expect(sonda(regia(poco))).toEqual([]);
    expect(sonda(regia(poco, { camera: () => ({ x: 0, y: 0, z: 3 }) }))).toHaveLength(1);
  });

  it("uno strappo dichiarato dalla regia resta scritto, col suo perché", () => {
    expect(sonda(regia(salta, { voluti: [{ da: 0.9, a: 1.1, perche: "il crac" }] }))[0].voluto).toBe("il crac");
  });

  it("di Zara e di Rocco si guarda il corpo: una posa cambiata in un disegno si vede anche se non si spostano", () => {
    const posa = (chi: string, prima: object, dopo: object) => sonda(regia(() => 0, { attori: ({ t }) => [{ chi, x: 0, y: 0, posa: t < 1 ? prima : dopo }] }));
    expect(posa("zara", { inPiedi: 1, yaw: -1.1 }, { inPiedi: 0, yaw: 0.7 })).toHaveLength(1);
    expect(posa("rocco", { yaw: -1 }, { yaw: 0.9 })).toHaveLength(1);
    expect(posa("rocco", { yaw: -1 }, { yaw: -1 })).toEqual([]);
  });
});
