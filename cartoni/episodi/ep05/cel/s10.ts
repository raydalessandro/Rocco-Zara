// s10 · La nocca (p.5): una nocca sola su una cesta. Aspetta. Poi la cesta scivola via, intera.
import { POSE, dove } from "../../../cel/cast/rocco/moto";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { SUL_MOLO, alla, detta, muto, rocco, testa, quadro } from "./comune";

const Y = SUL_MOLO;
const R = { x: 2700, y: Y };
const FERMA = { ...POSE.misura, nocca: 1, avanti: 40, zampaAlta: 0.62 };
const PUNTO = dove(FERMA, "zampa");
const CESTA = { x: R.x + PUNTO.x - 172, y: Y + 12 };
const STACCO = 7.9;
/** Quanto è arrivata la nocca, 0 a terra … 1 sulla cesta. */
const nocca = (i: Istante) => rampa(i.t, alla(i, "appoggiare") - 0.7, alla(i, "appoggiare") + 0.35);
const scivola = (i: Istante) => rampa(i.t, detta(i, "gli venne il gesto").a - 0.5, detta(i, "gli venne il gesto").a + 1.7);
function attori(i: Istante): Attore[] {
  const k = nocca(i);
  const via = scivola(i);
  const finito = rampa(i.t, STACCO + 1.6, STACCO + 2.4);
  const lui = rocco(i, R.x, R.y, {
    ...FERMA, nocca: k * (1 - finito), avanti: (40 + 26 * via) * (1 - finito), zampaAlta: (0.62 * k + 0.12 * Math.sin(Math.PI * k)) * (1 - finito),
    testaPitch: lerp(0.3, 0.12, finito), testaYaw: lerp(-0.75, -0.9, finito), gy: lerp(0.75, 0.1, finito), sorriso: 0.1 + 0.35 * via, pena: 0.3 * (1 - via),
  });
  return i.taglio.n === 0 ? [lui] : [muto(i, 1700, Y + 16, { seme: 2, yaw: 0.7, testaPitch: 0.25 * finito, sorriso: 0.3 * finito }), lui];
}
const cose = (i: Istante): Cosa[] => [{ tipo: "cestino", piano: "davanti", dati: { x: CESTA.x - 520 * scivola(i), y: CESTA.y, w: 230, gira: 0, piena: "pesce", seme: 11 } }];
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo",
    fondale: "giorno",
    cielo: 7,
    mondoDa: 310,
    peso: true,
    terreno: true,
    tagli: [{ fino: STACCO, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(perTaglio(i, [{ da: [CESTA.x + 90, Y - 150, 1.9], a: [CESTA.x + 90, Y - 150, 1.9] }, quadro("intesa", [testa("giurato", 1700, Y), testa("rocco", R.x, R.y)], { stringe: 1.04 })]), i.mondo),
    luce: (i) => luceFilm("ep05", "s10", i.t / i.durata),
    meteo: () => ({ vento: 0.15 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "rocco", gesto: "sollievo", su: "si rompeva meno", dopo: 0.1 }] },
));
