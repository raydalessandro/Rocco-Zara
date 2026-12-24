// s12 · Il silenzio di Rocco (p.8): le assi si piegano, arriva, si siede. Due schiene, una enorme e una minuscola. Restiamo lì.
import { cammina } from "../../../cel/cast/rocco/moto";
import { MOLO } from "../../../cel/luoghi/rivalba_molo";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { TAU, lerp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { rocco, soloSotto, zara } from "./comune";
import { POSTO } from "./s11a";

const YAW = -1.15;
const FERMO = 4.1;
const CAMMINO = { da: -0.6, durata: FERMO + 0.6, passi: 10, yaw: YAW };
const QUI = 2880;
/** Quanto sta indietro sulle assi, in cammino e poi di spalle: girandosi, la zampa di dietro finiva oltre il bordo, sull'acqua. */
const INDENTRO = [30, 42] as const;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = cammina(t, CAMMINO);
  const fine = cammina(99, CAMMINO).dx;
  const gira = rampa(t, FERMO - 0.1, FERMO + 1.3);
  const siede = rampa(t, FERMO + 1.2, FERMO + 2.5);
  // il peso che arriva a terra: un rimbalzo piccolo, e le assi lo sentono
  const u = t - (FERMO + 2.4);
  const molla = u > 0 ? Math.exp(-3.5 * u) * Math.sin(u * 8) : 0;
  // girato di spalle, dopo un poco inclina la testa verso di lei
  const verso = rampa(t, i.battute[0].a - 0.2, i.battute[0].a + 1.4);
  const giu = 7 * siede + 5 * molla;
  const guarda = rampa(t, 1.6, 2.4) - rampa(t, FERMO + 1.6, FERMO + 2.6);
  return [
    zara(i, POSTO, MOLO.y + 0.6 * giu, { yaw: -2.75, testaYaw: lerp(-2.7, -3.75, guarda), testaPitch: 0.08 - 0.06 * verso, testaRoll: 0.03 * verso, orecchie: [0.2, 0.2] }),
    rocco(i, QUI - fine + m.dx - 190 * gira, MOLO.y - lerp(...INDENTRO, gira) + giu, {
      ...m.posa,
      // si gira coi passi, piano: un giro intero di zampe
      passo: m.posa.passo! + TAU * gira,
      yaw: lerp(YAW, 2.95 - 2 * Math.PI, gira),
      testaYaw: lerp(YAW * 0.95, 2.95 - 2 * Math.PI + 0.35 * verso, rampa(t, FERMO, FERMO + 1.7)),
      testaPitch: 0.14 + (m.posa.testaPitch ?? 0),
      siede: siede - 0.05 * molla,
      orecchie: [0.15 + 0.04 * ondeggia(t, 1), 0.15],
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "rivalba_molo",
    fondale: fondaleFilm("ep03", "s12"),
    cielo: 5,
    mondoDa: 325,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([2380, 830, 0.72], [2370, 850, 0.8], i.t / i.durata, true), i.mondo),
    luce: (i) => soloSotto(luceFilm("ep03", "s12", i.t / i.durata)),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.08, nebbia: 0.18, luccichii: 0.8 }),
    attori,
  },
), { quanto: 0.3, senza: ["barca"] });
