// s03 · Avanti. Solo. (p.3): Rocco guarda il valico, il cielo, Zara, e si muove. La camera resta con lei. Lui è sempre più piccolo.
import { testaDi } from "../../../cel/inquadrature/teste";
import { quadro } from "../../../cel/inquadrature";
import { cammina } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { rocco, vaETorna, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s03");
const [CIELO, LEI, VA] = [T.quando("poi il cielo") - 0.1, T.quando("poi Zara") - 0.1, T.quando("si mosse") - 0.3];
const ASPETTA = T.quando("Aspetta") - 0.9;
const GUARDA = T.quando("Guardarlo andare") - 0.4;
const PASSI = T.quando("Rocco camminava") - 0.5;
const Z = { x: 2420, y: 1480 };
const VIA = { da: VA + 0.1, durata: T.durata - VA + 6, passi: 2 * Math.round((T.durata - VA + 6) / 1.3), yaw: 2.05 };
const R = { x: 2960, y: 1470 };

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  const zampa = vaETorna(t, ASPETTA + 0.7, ASPETTA + 1.2, GUARDA + 0.9, GUARDA + 1.9);
  const lei = zara(i, Z.x, Z.y, { yaw: n === 3 ? 1.75 : 1, testaYaw: n === 3 ? 1.85 : lerp(1, 1.15, rampa(t, VA, VA + 1)), testaPitch: -0.12 * (1 - rampa(t, VA, VA + 3)), alza: 0.8 * zampa, tocca: zampa, scorre: 0.6 * zampa, orecchie: [0.05, 0.05], sorriso: -0.1, coda: 0 });
  if (n === 2) return [lei];
  const c = cammina(t, VIA);
  const [a, b, d] = [rampa(t, CIELO, CIELO + 0.5), rampa(t, LEI, LEI + 0.5), rampa(t, VA - 0.4, VA + 0.7)];
  const guarda = { testaYaw: lerp(lerp(1.35, 1.1, a), lerp(-0.2, 2, d), Math.max(b, d)), testaPitch: lerp(lerp(0.08, -0.4, a), lerp(0.25, 0.1, d), Math.max(b, d)) };
  return [
    rocco(i, R.x + c.dx, R.y + c.dy, t < VA + 0.1
      ? { yaw: lerp(1.85, 2.05, rampa(t, VA - 0.7, VA + 0.1)), ...guarda, pena: 0.3, sorriso: 0.1 * b, orecchie: [0.1, 0.1] }
      : { ...c.posa, testaYaw: guarda.testaYaw, testaPitch: guarda.testaPitch + (c.posa.testaPitch ?? 0), pena: 0.3 * (1 - d), sorriso: 0.1 * (1 - d), orecchie: [0.05, 0.05] }, { scala: c.scala }),
    lei,
  ];
}
const Q = quadro("tenerezza", [testaDi("zara", Z.x, Z.y)], { verso: 1, testa: 0.34 });
export const regia: Regia = popola(recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s03"),
    cielo: 2,
    mondoDa: 845,
    peso: true,
    terreno: true,
    tagli: [{ fino: ASPETTA, primoPiano: false }, { fino: GUARDA, primoPiano: false }, { fino: PASSI, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    // lei non la si lascia mai: è lui che va
    camera: (i) => respiro(perTaglio(i, [
      { da: [2900, 1000, 0.74], a: [2940, 1000, 0.72], morbida: true },
      { da: [3060, 1010, 0.86], a: [3060, 1010, 0.86] },
      Q,
      { da: [3380, 960, 0.64], a: [3380, 950, 0.64] },
    ]), i.mondo),
    luce: (i) => luceFilm("ep12", "s03", i.t / i.durata),
    meteo: () => ({ vento: 0.25 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "tenerezza", su: "Guardarlo andare", dopo: 1.2 }] },
));
