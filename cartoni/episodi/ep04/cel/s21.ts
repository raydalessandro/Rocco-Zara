// s21 · Zara andò (p.15): davanti, di pietra in pietra, senza un suono. Dietro, la fila si muove di nuovo, tutta.
import { passoZara } from "../../../cel/cast/zara/posa";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { mescolaLuce, LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { NOTTE, NOTTE_FONDA, portatrice, quando, scena, sullaFila, zaraFerma } from "./comune";

const { durata, b } = scena("s21");
const [ando, dietro] = b;
const FILA = dietro.da - 0.2;
const ULTIMO = quando(dietro, "fino all'ultimo") - 0.4;
const V = 150;
const X0 = 1620;
/** Lei parte; dietro partono una alla volta. */
const strada = (t: number) => V * Math.max(0, t - ando.da - 0.1) * rampa(t, ando.da - 0.4, ando.da + 1.2);

function zara(i: Istante, x: number, percorsa: number): Attore {
  const { y, volo } = sullaFila(x);
  return { chi: "zara", x, y: y + 4, posa: { ...zaraFerma(i, 1, [ando.a + 1.2, 6.8]), yaw: 1.1, testaYaw: 1, testaPitch: 0.1 - 0.12 * volo, leggero: 1, passo: passoZara(percorsa / 0.89, 0, 1) + 0.01, coda: 0.45, orecchie: [-0.12, -0.12], pup: 0.5 } };
}

export const regia: Regia = {
  luogo: "rivalba",
  fondale: "notteTempesta",
  cielo: 5,
  tagli: [{ fino: FILA, primoPiano: false }, { fino: ULTIMO, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      i.taglio.n === 0
        ? { x: X0 + 90 + strada(i.t) * 0.9, y: 985, z: lerp(1.25, 1.15, i.taglio.u) }
        : perTaglio(i, [{ da: [0, 0, 1], a: [0, 0, 1] }, { da: [2500, 950, 0.8], a: [3200, 940, 0.72], morbida: true }, { da: [4250, 1010, 1.15], a: [4420, 1010, 1.2], morbida: true }]),
      i.mondo,
    ),
  // verso il chiaro
  luce: (i) => mescolaLuce(mescolaLuce(NOTTE_FONDA, NOTTE, rampa(i.t, 0, 5)), LUCI.albaFredda, 0.3 * rampa(i.t, ULTIMO - 2, durata)),
  meteo: () => ({ vento: 0.2, piena: 0.95 }),
  attori(i): Attore[] {
    const { t } = i;
    if (i.taglio.n === 0) {
      const d = strada(t);
      return [zara(i, X0 + d, d), portatrice(i, 1190 + 0.8 * strada(t - 1.2), 1190, { seme: 4, porta: "cucciolo" })];
    }
    if (i.taglio.n === 1) {
      const d = V * 1.15 * (t - FILA);
      const f = [2560, 2100, 1640, 1180].map((x, k) => portatrice(i, x + d, x, { seme: [0, 4, 6, 3][k], porta: (["cucciolo", "cesta", "cucciolo", "cucciolo"] as const)[k] }));
      // seconda, dietro di lei: Cervara, a bocca libera
      f[0] = { ...f[0], chi: "cervara", posa: { ...f[0].posa, porta: undefined } as Attore["posa"] };
      return [...f.reverse(), zara(i, 3020 + d, d)];
    }
    // l'ultimo: la piccola col fratellino. Il peso, poi la zampa
    const d = 118 * (t - ULTIMO);
    const x = 3950 + d;
    const { y } = sullaFila(x);
    const p = portatrice(i, x, 3950, { seme: 8, porta: "cucciolo" });
    return [{ ...p, y, scala: 0.6, posa: { ...p.posa, piccola: 1, corsa: 0, leggero: 1, passo: passoZara(d / 0.91 / 0.6, 0, 1) + 0.01, sorriso: 0.5 } as Attore["posa"] }];
  },
};
