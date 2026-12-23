// s19 · Al sicuro (p.15): lo dice piano, di lato, senza voltarsi del tutto. Il tuono dopo arriva da più lontano.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { quando } from "./incontro";
import { CONCA, PIANTATO, RIPARATA, att, ciglia, lampoPrima, nottePiu, ombreRiparo, roccoRipara, zaraRiparata } from "./tempesta";
import { rigira } from "./rigiro";

const lontano = (i: Istante) => lampoPrima(i.t, i.battute[1].da + 0.1, 0.35);
/** Il vento che si stanca. */
const forza = (i: Istante) => lerp(0.7, 0.25, rampa(i.t, 0, i.durata));

function lui(i: Istante): Attore {
  const [detto] = i.battute;
  const P = roccoRipara(i, forza(i));
  // l'ha sentita: le orecchie si alzano, gli occhi scendono, e resta fermo
  const s = rampa(i.t, quando(detto, "sentita"), detto.a + 0.6);
  const c = rampa(i.t, detto.a + 0.8, detto.a + 2);
  return att("rocco", PIANTATO, CONCA, {
    ...P,
    testaPitch: 0.2 + 0.12 * s,
    gy: 0.35 + 0.45 * s,
    testaYaw: lerp(-1.0, -0.9, s),
    gx: lerp(-0.2, -0.45, s),
    pup: lerp(0.52, 0.66, s),
    sorriso: 0.5 * c,
    orecchie: [lerp(P.orecchie[0], 0.05, s), lerp(P.orecchie[1], 0.1, s)],
    chiuso: Math.max(0.14 * (1 - s), ciglia(i, "rocco", [1.1, 6.35])),
  });
}

function lei(i: Istante): Attore {
  const [detto, tuono] = i.battute;
  const Z = zaraRiparata(i, [0.9, 5.4]);
  // comincia a voltarsi, e non finisce: gli occhi vanno più in là del muso
  const volta = rampa(i.t, detto.da - 0.8, detto.da + 0.2);
  const via = rampa(i.t, detto.a + 0.2, detto.a + 0.9);
  const l = rampa(i.t, tuono.da, tuono.da + 0.8);
  return att(
    "zara",
    RIPARATA,
    CONCA + 6,
    {
      ...Z,
      testaYaw: lerp(-0.2, 0.25, volta) - 0.12 * via + 0.35 * l,
      testaPitch: 0.02 + 0.05 * via - 0.12 * l,
      gx: lerp(-0.2, 0.55, volta) - 0.7 * via + 0.5 * l,
      gy: lerp(0.05, -0.15, volta) + 0.3 * via - 0.45 * l,
      sorriso: 0.15 * volta + 0.3 * via,
      schiaccia: 0,
      orecchie: [Z.orecchie[0] - 0.25 * volta, Z.orecchie[1] - 0.25 * volta],
    },
    { bordo: 0.6, ombraAddosso: { x: -500, forza: 0.12 } },
  );
}

export const regia: Regia = rigira({
  luogo: "soglia_conca",
  fondale: "notteTempesta",
  cielo: 1,
  mondoDa: 267,
  tagli: [{ fino: 4.55, fuoco: "figure" }, { fino: 6.95, fuoco: "figure" }, { fino: 99 }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1190, 790, 1.18], a: [1170, 790, 1.28], morbida: true },
        { da: [1320, 720, 1.12], a: [1310, 730, 1.2], morbida: true },
        { da: [1330, 830, 0.9], a: [1400, 850, 0.7], morbida: true },
      ]),
      i.mondo,
    ),
  luce: (i) => nottePiu(lontano(i)),
  meteo: (i) => ({ vento: [0.7, 0.5, 0.35][i.taglio.n], verso: -1, pioggia: lerp(0.6, 0.25, rampa(i.t, 0, i.durata)), lampo: lontano(i) }),
  attori: (i) => [lui(i), lei(i)],
  ombre: ombreRiparo,
}, [
  { chi: "rocco", gesto: "tenerezza", su: "al sicuro", dopo: 0.8 },
  { chi: "zara", gesto: "imbarazzo", su: "al sicuro", dopo: 0.9, forza: 0.6 },
]);
