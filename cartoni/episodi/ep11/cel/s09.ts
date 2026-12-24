// s09 · Non c'era una terza (p.8): un passo, una sosta. La stessa inquadratura, e il varco ogni volta più grande. Gli occhi di Rocco sul mulo.
import { fondaleFilm } from "../../../film/colori";
import { cammina } from "../../../cel/cast/rocco/moto";
import { TERRA } from "../../../cel/luoghi/anguicorte_varco";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { alPasso, bue, cammino, limone, mastino, mulo, rocco, va, zara } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s09");
const S = [0, T.quando("pensò Rocco"), T.quando("Due frasi") - 0.3] as const;
/** Dove comincia Rocco a ogni passo della fila. */
const X = [4350, 3900, 3620] as const;
const YAW = -1.2;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  const da = S[n] + (n === 2 ? -9 : 0.35);
  const passo = { da, durata: 1.25, passi: 4, yaw: YAW };
  const r = cammina(t, passo);
  const z = va(t, da + 0.1, 1.1, 300);
  const b = cammino("bue", t, da - 0.15, 1.2, -310);
  const guarda = n === 2 ? rampa(t, S[2] + 0.9, S[2] + 1.6) : 0;
  return [
    mastino(i, 3330, 1262, { seme: 2, ritta: 1, yaw: -0.2, testaYaw: 0.2 }),
    mulo(i, 1840, 1300, { yaw: 1.05, testaYaw: 0.9, testaPitch: 0.35, gy: 0.5 }),
    ...(n < 2 ? [bue(i, X[n] - (n ? 770 : 1130) + b.dx, 1310, { seme: 1, yaw: -1.2, testaYaw: -1.2, testaPitch: 0.15, ...b.posa })] : []),
    rocco(i, X[n] + r.dx, TERRA + r.dy, {
      ...r.posa, yaw: YAW, testaYaw: -1.1, testaPitch: lerp(0.36, 0.2, guarda) + (r.posa.testaPitch ?? 0), collo: 36, gy: lerp(0.45, 0, guarda), gx: -0.35 * guarda, sorriso: -0.25, pena: 0.6, orecchie: [0.4, 0.4],
    }, { scala: r.scala }),
    zara(i, X[n] - 640 - z.d, TERRA + 60, { ...alPasso(z, -1.15), testaPitch: 0.1, orecchie: [0.35, 0.35], sorriso: -0.15, collo: -0.1 }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "anguicorte_varco",
    fondale: fondaleFilm("ep11", "s09"),
    cielo: 3,
    mondoDa: 542,
    peso: true,
    terreno: true,
    tagli: [{ fino: S[1], primoPiano: false }, { fino: S[2], primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [3320, 910, 0.61], a: [3320, 910, 0.61] },
      { da: [2950, 900, 0.7], a: [2950, 900, 0.7] },
      { da: [2960, 790, 1.2], a: [2930, 780, 1.35], morbida: true },
    ]), i.mondo),
    luce: (i) => limone("s09", i.t / i.durata),
    meteo: () => ({ vento: 0.12, piena: 0.3 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "malinconia", su: "una terza", dopo: 0.2, forza: 0.8 }] },
);
