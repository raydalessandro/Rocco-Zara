// s18 · Morse la pietra (p.13): una nocca, poi la spalla, la schiena contro la corrente. Il corno cerca, scivola, entra di
// traverso. All'aggancio si ferma tutto, anche la camera.
import { POSE, cammina, colPunto, fermo } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import { liscio, ondeggia, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, ACQUA, PRESA, agganciato, dice, rocco, tra } from "./comune";

/** L'aggancio: dopo «di traverso nell'incastro», prima di «Morse la pietra». */
const morso = (i: Istante) => dice(i, "Morse la pietra") - 0.35;
const FINE = colPunto(PRESA, POSE.aggancia, "base");

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) {
    // dalla riva dentro l'acqua, un passo alla volta
    const c = cammina(i.t, { da: -0.6, durata: 7.4, passi: 12, yaw: -1.25 });
    const x = 3950 + c.dx;
    // affonda dove comincia l'acqua: prima le zampe davanti, poi tutto
    const giu = rampa(-x, -3965, -3600);
    return [rocco(i, x, tra(1290, 1330, giu), { ...fermo(i.mondo, -1.25), ...c.posa, testaYaw: -1.2, testaPitch: 0.24 + (c.posa.testaPitch ?? 0), collo: 26, acqua: 70 * giu, corrente: 0.7 * giu, spinta: 0.45 * giu, bagnato: 0.7 * giu, chiuso: 0.2 * giu, pena: 0.5, sorriso: -0.3, orecchie: [0.5, 0.5] }, { appoggia: giu < 0.12 })];
  }
  const m = morso(i);
  if (i.taglio.n === 1) {
    // di traverso: la corrente sul fianco, la schiena che regge
    const u = i.taglio.u;
    const p: PosaRocco = { ...POSE.traverso, yaw: -1.25, testaYaw: -1.15, testaPitch: 0.14 + 0.08 * ondeggia(i.mondo * 1.3, 2), acqua: ACQUA, trema: 0.4, spinta: 0.6 + 0.35 * ondeggia(i.mondo * 1.6, 1), corrente: 1, resp: Math.sin(i.mondo * 2.8), collo: 10 };
    return [rocco(i, FINE.x + tra(330, 150, liscio(u)), FINE.y, p, { appoggia: false })];
  }
  // il corno cerca: arriva, scivola giù, torna, ed entra
  const u = i.t - m;
  const cerca = liscio(rampa(u, -3.4, -2.3));
  const scivola = rampa(u, -2.1, -1.75) * (1 - liscio(rampa(u, -1.6, -0.75)));
  const entra = rampa(u, -0.42, 0);
  const dx = tra(150, 46, cerca) + 40 * scivola - 46 * entra;
  const dy = tra(-60, -8, cerca) + 74 * scivola + 8 * entra;
  const saldo = rampa(u, 0, 0.5);
  const a = agganciato(i, { trema: tra(0.7, 0.2, saldo), spinta: tra(0.9, 0.6, saldo), pietra: 0.5 * entra, chiuso: tra(0.2, 0.55, rampa(u, -0.3, 0.1)) - 0.3 * rampa(u, 1.2, 2), testaRoll: 0.09 * (1 - entra) });
  return [{ ...a, x: a.x + dx, y: a.y + dy }];
}
export const regia: Regia = popola(recita({
  ...FILM("s18"),
  luogo: "argine",
  mondoDa: 350,
  tagli: [{ fino: 5.1, primoPiano: false }, { fino: 8.79, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    scossa(
      i.taglio.n < 2
        ? respiro(perTaglio(i, [{ da: [3560, 1020, 0.82], a: [3300, 1000, 0.95], morbida: true }, { da: [3130, 900, 1.05], a: [3020, 870, 1.18], morbida: true }]), i.mondo)
        : (() => {
            const k = liscio(rampa(i.t, i.taglio.da, morso(i)));
            return { x: tra(2830, 2780, k), y: tra(810, 800, k), z: tra(1.35, 1.7, k) };
          })(),
      i.t, morso(i), 13, 0.6,
    ),
  meteo: () => ({ vento: 0.4, nebbia: 0.15, piena: 1 }),
  attori,
  cose: (i) => (i.taglio.n === 2 && i.t > morso(i) ? [{ tipo: "schegge", dati: { u: i.t - morso(i), x: PRESA.x, y: PRESA.y + 40 } }] : []),
}, { vita: 0.35 }));
