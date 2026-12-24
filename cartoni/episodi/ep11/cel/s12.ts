// s12 · A mezz'aria (p.11): la riga di luce taglia il varco a metà. Lo stilo fermo, la punta, gli occhi del mulo. Nessuno si muove. Lunghissimo.
import { fondaleFilm } from "../../../film/colori";
import { PALO, TERRA } from "../../../cel/luoghi/anguicorte_varco";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { artiglio, davanti, limone, mercante, mulo, rocco, zara } from "./comune";
import { MULO } from "./s11";
import { tempi } from "./tempi";

const T = tempi("ep11", "s12");
const STILO = T.quando("Lo stilo") - 0.1;
const CARICO = T.quando("Il carico davanti") - 0.3;
const FALCO = T.quando("Il falco") - 0.2;
const BASTO = T.quando("Il basto addosso") - 0.2;
const OCCHI = T.quando("una notte di pietre") - 0.2;
const PUNTA = T.fine("senza chiedere") + 0.9;
const LARGO = PUNTA + (T.durata - PUNTA) * 0.42;
/** Il muso del mulo, quando guarda verso di noi chino sul registro: da sommare a x e y. */
export const BOCCA = { dx: 104, dy: -352 } as const;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  // immobile: respira, e basta
  const lui = (occhi = 0) => mulo(i, MULO.x, MULO.y, { yaw: 0.35, testaYaw: 0.08, testaPitch: 0.36, gy: lerp(0.35, 0, occhi), pup: 0.5, triste: 0.8, orecchie: [0.2, 0.2], testaRoll: 0, resp: 0.8 * Math.sin(t * 1.3) });
  const loro = [
    rocco(i, 3650, TERRA + 10, { yaw: -1.05, testaYaw: -0.95, testaPitch: 0.16, pena: 0.6, sorriso: -0.25, pup: 0.5, orecchie: [0.25, 0.25] }),
    zara(i, 2970, TERRA + 60, { yaw: -0.85, testaYaw: -0.9, testaPitch: -0.12, gy: -0.15, orecchie: [0.25, 0.25], sorriso: -0.2, coda: 0 }),
  ];
  if (n === 0 || n === 7) return [mulo(i, 1700, 1300, { yaw: 1.05, testaYaw: 0.95, testaPitch: 0.22, resp: 0.8 * Math.sin(t * 1.3) }), mercante(i, 4660, 1320, { yaw: -1.1, testaYaw: -0.7, testaPitch: 0.12 }), artiglio(i, PALO.x, PALO.cima, { yaw: -0.7, testaYaw: -0.9, testaPitch: 0.25, ali: 0.6 }), ...loro];
  if (n === 2) return loro;
  if (n === 3) return [artiglio(i, PALO.x, PALO.cima, { yaw: -0.6, testaYaw: -0.8, testaPitch: 0.3, ali: 0.6 })];
  if (n === 4) return [mulo(i, 1700, 1330, { yaw: -1.1, testaYaw: -1.05, testaPitch: 0.3 })];
  return [lui(n === 5 ? rampa(t, OCCHI + 1.2, OCCHI + 1.8) : 0)];
}
function cose(i: Istante): Cosa[] {
  const n = i.taglio.n;
  if (n === 0 || n === 7) return [davanti("stilo", { x: 1700 + 395, y: 1300 - 262, angolo: -0.25, scala: 0.62 })];
  if (n !== 1 && n !== 5 && n !== 6) return [];
  const trema = 1.2 * Math.sin(i.t * 7);
  return [davanti("stilo", { x: MULO.x + BOCCA.dx + 26, y: MULO.y + BOCCA.dy + 164 + trema, angolo: -0.2, scala: 0.8 })];
}
export const regia: Regia = recita(
  {
    luogo: "anguicorte_varco",
    fondale: fondaleFilm("ep11", "s12"),
    cielo: 3,
    mondoDa: 580,
    peso: true,
    terreno: true,
    tagli: [
      { fino: STILO, primoPiano: false },
      { fino: CARICO, fuoco: "figure", primoPiano: false },
      { fino: FALCO, primoPiano: false },
      { fino: BASTO, primoPiano: false },
      { fino: OCCHI, fuoco: "figure", primoPiano: false },
      { fino: PUNTA, fuoco: "figure", primoPiano: false },
      { fino: LARGO, fuoco: "figure", primoPiano: false },
      { fino: 99, primoPiano: false },
    ],
    // niente camera: neanche il respiro
    camera: (i) => perTaglio(i, [
      { da: [2990, 900, 0.62], a: [2990, 900, 0.62] },
      { da: [MULO.x + 110, MULO.y - 330, 2.6], a: [MULO.x + 110, MULO.y - 330, 2.6] },
      { da: [3200, 890, 0.95], a: [3200, 890, 0.95] },
      { da: [PALO.x - 20, 400, 1.9], a: [PALO.x - 20, 400, 1.9] },
      { da: [1735, 920, 2.6], a: [1735, 920, 2.6] },
      { da: [MULO.x + 95, MULO.y - 480, 2.6], a: [MULO.x + 95, MULO.y - 480, 2.6] },
      { da: [MULO.x + 130, MULO.y - 200, 4.2], a: [MULO.x + 130, MULO.y - 200, 4.2] },
      { da: [2990, 900, 0.62], a: [2990, 900, 0.62] },
    ]),
    luce: (i) => limone("s12", i.t / i.durata),
    meteo: () => ({ vento: 0.04, piena: 0.5 }),
    attori,
    cose,
  },
  { vita: 0.25 },
);
