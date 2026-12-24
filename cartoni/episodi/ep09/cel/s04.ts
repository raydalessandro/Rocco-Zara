// s04 · Il Mercante delle Vie (p.4): al centro delle due righe, già voltato verso di loro. Parla in fretta, cammina piano.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_MERCANTE } from "../../../cel/cast/mercante";
import { cammina } from "../../../cel/cast/rocco/moto";
import { popola } from "../../../cel/vita";
import { EP09 } from "../copione";
import { alPasso, bestia, gira, rocco, tempi, va, zara, zoccoli } from "./comune";

const T = tempi(EP09, "s04");
const Y = 1400;
/** Dove si fermano i due, e dove li aspetta il Mercante: servono anche a s05. */
export const POSTI = { zara: 2180, rocco: 1600, mercante: 3250, y: Y } as const;
/** Il Mercante mastica quando non parla. */
export const mastica = (i: Istante) => (i.bocca("mercante") > 0.02 ? 0 : 0.5 + 0.5 * Math.sin(i.t * 4.2));

export function carovana(i: Istante): Attore[] {
  return [
    bestia(i, "mulo", 4080, 1300, { seme: 1, basto: 1, yaw: -0.9, testaYaw: -0.7, collo: -0.2 }, { scala: 0.92 }),
    bestia(i, "bue", 4750, 1310, { seme: 4, giogo: 1, yaw: -1.1, testaYaw: -1, collo: -0.5 }, { scala: 0.9 }),
  ];
}
function attori(i: Istante): Attore[] {
  const { t } = i;
  const P = { da: 0.2, durata: T.a(0) - 1.2, passi: 12, yaw: 1.2 };
  const [m, fine] = [cammina(t, P), cammina(99, P)];
  const z = va(t, 0.1, P.durata + 0.1, 940);
  const viene = va(t, T.da(2) + 0.2, T.a(2) - T.da(2), 330);
  const testa = rampa(t, T.su(2, "Con me"), T.su(2, "Con me") + 0.6);
  return [
    ...carovana(i),
    bestia(i, "mercante", POSTI.mercante - viene.d, Y - 40, {
      ...(viene.d > 0 ? zoccoli(viene, -1, FALCATA_MERCANTE) : { yaw: -0.85 }), testaYaw: lerp(-0.8, -0.95, testa), testaPitch: 0.04, carico: 1, mastica: mastica(i), sorriso: 0.25, gx: -0.35, gy: 0.15,
    }, { voce: "mercante" }),
    rocco(i, POSTI.rocco + (m.dx - fine.dx) / fine.scala, Y + (m.dy - fine.dy) / fine.scala, { ...m.posa, yaw: 1.2, testaYaw: 1.05, testaPitch: 0.12 + (m.posa.testaPitch ?? 0), pena: 0.25, gx: 0.4, sorriso: 0 }, { scala: m.scala / fine.scala }),
    zara(i, POSTI.zara - 940 + z.d, Y + 20, { ...(z.vivo > 0 ? alPasso(z, 1.2) : { inPiedi: 1, yaw: 1.2, testaYaw: 0.9, ampiezza: 0 }), testaPitch: -0.12, gx: 0.4, gy: -0.3, orecchie: [0.2, 0.2], sorriso: -0.1 }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "aperto_crocevia",
  mondoDa: 95,
  tagli: [{ fino: T.a(0) + 0.15 }, { fino: T.a(1) + 0.15, fuoco: "figure", primoPiano: false }, { fino: T.su(2, "Con me") - 0.15, primoPiano: false }, { fino: T.su(2, "Buon prezzo") - 0.1, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2750, 890, 0.62], a: [2650, 900, 0.64], morbida: true },
    { da: [3080, 720, 1.02], a: [3070, 710, 1.1], morbida: true },
    { da: [2420, 920, 0.7], a: [2420, 920, 0.7] },
    { da: [2900, 720, 1.05], a: [2820, 720, 1.05] },
    { da: [2180, 950, 0.82], a: [2160, 950, 0.86], morbida: true },
  ]), i.mondo),
  attori,
}, { gesti: [{ chi: "zara", gesto: "allerta", su: "Due sagome", dopo: 0.7 }, { chi: "rocco", gesto: "imbarazzo", su: "non sagome", dopo: 0.5, forza: 0.8 }] }), { quanto: 0.6 });
