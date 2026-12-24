// s16 · Il basto lo portiamo noi (p.14): i due tratti piani, da vicino. Rocco li guarda, e cammina. La città dietro, sempre più piccola.
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cammina } from "../../../cel/cast/rocco/moto";
import { TERRA } from "../../../cel/luoghi/anguicorte_lontana";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { alPasso, cammino, davanti, mercante, rocco, va, zara } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s16");
const ROCCO = T.quando("Adesso il basto") - 0.55;
const LARGO = T.quando("Non sembrava") - 0.35;
const CAMMINO = { da: -4, durata: T.durata + 10, passi: 40, yaw: 1.35 };
const STRADA = cammina(99, CAMMINO).dx;
const VIA = cammina(0, CAMMINO).dx;
/** I due fagotti col segno, quando il Mercante va a destra (yaw 1,2). */
const FAGOTTI = [{ dx: -130, dy: -478 }, { dx: 6, dy: -476 }] as const;
const [R, M, Z] = [1500, 2560, 2070];
const passo = (t: number) => va(t, CAMMINO.da, CAMMINO.durata, STRADA).d - VIA;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const r = cammina(t, CAMMINO);
  const m = cammino("mercante", t, CAMMINO.da, CAMMINO.durata, STRADA);
  const z = va(t, CAMMINO.da, CAMMINO.durata, STRADA);
  // guarda i due tratti, li dice, e poi guarda avanti
  const avanti = rampa(t, LARGO + 1.2, LARGO + 2.2);
  const su = i.taglio.n === 0 ? [] : [
    rocco(i, R + r.dx - VIA, TERRA + 10 + r.dy, { ...r.posa, testaYaw: 1.05, testaPitch: lerp(0.06, 0.18, avanti) + (r.posa.testaPitch ?? 0), gx: 0.35 * (1 - avanti), gy: lerp(-0.3, 0.1, avanti), pena: lerp(0.55, 0.25, avanti), sorriso: lerp(-0.05, 0.2, avanti), orecchie: [0.2, 0.2] }, { scala: r.scala }),
    zara(i, Z + z.d - VIA, TERRA + 80, { ...alPasso(z, 1.25), testaYaw: lerp(1.1, 0.2, i.taglio.n === 2 ? rampa(t, LARGO + 0.5, LARGO + 1) * (1 - avanti) : 0), testaPitch: -0.05, orecchie: [0.05, 0.05] }),
  ];
  return [mercante(i, M + m.dx - VIA, TERRA - 10, { yaw: 1.2, testaYaw: 1.15, ...m.posa }), ...su];
}
function cose(i: Istante): Cosa[] {
  const x = M + passo(i.t);
  // il passo del Mercante dondola: il segno dondola col fagotto
  return FAGOTTI.map((f) => davanti("firme", { x: x + f.dx, y: TERRA - 10 + f.dy, scala: 0.62, che: "piani", fatto: 1 }));
}
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_lontana",
    fondale: fondaleFilm("ep11", "s16"),
    cielo: 1,
    mondoDa: 645,
    peso: true,
    terreno: true,
    tagli: [{ fino: ROCCO, fuoco: "figure", primoPiano: false }, { fino: LARGO, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => {
      const d = passo(i.t);
      const c = [
        camTra([M + d - 100, TERRA - 470, 2.5], [M + d - 100, TERRA - 480, 2.3], i.taglio.u, true),
        camTra([R + d + 420, TERRA - 590, 1.25], [R + d + 420, TERRA - 590, 1.3], i.taglio.u, true),
        // loro vanno, e la camera li lascia andare
        camTra([R + d + 700, 930, 0.72], [R + d + 420, 940, 0.62], i.taglio.u, true),
      ][i.taglio.n];
      return respiro(c, i.mondo);
    },
    luce: (i) => luceFilm("ep11", "s16", i.t / i.durata),
    meteo: () => ({ vento: 0.3 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "rocco", gesto: "malinconia", su: "lo portiamo noi", dopo: 0.8, forza: 0.7 }] },
), { quanto: 0.25 });
