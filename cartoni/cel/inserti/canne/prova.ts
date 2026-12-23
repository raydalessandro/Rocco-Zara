// Cose che si rompono: tre passi di Rocco nel canneto (p.11), poi il ramo che esplode e lo stormo (p.7).
//   npm run cartone:cel -- --prova cartoni/cel/inserti/canne/prova.ts --foglio 12
import { camTra, scossa } from "../../motore/camera";
import type { Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { clamp, lerp, liscio, rampa } from "../../motore/numeri";

const TAGLIO = 7;
const CRACK = 8.6;
/** Tre passi, uno ogni 1,3 secondi. */
const passo = (t: number) => clamp((t - 1.4) / 1.3, 0, 3);
const strada = (t: number) => Math.floor(passo(t)) + liscio(passo(t) % 1);
const xRocco = (t: number) => lerp(2230, 1300, strada(t) / 3);

export const prova: Prova = {
  durata: 12.5,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: TAGLIO, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => (i.taglio.n ? scossa(camTra([1500, 860, 0.8], [1420, 780, 0.74], rampa(i.t, 9, 12), true), i.t, CRACK) : camTra([1430, 840, 0.76], [1330, 830, 0.82], rampa(i.t, 1, 6), true)),
    luce: () => LUCI.giorno,
    attori: (i) =>
      i.taglio.n ? [] : [{ chi: "rocco", x: xRocco(i.t), y: 1196, posa: { yaw: -0.95, testaYaw: i.t > 5.4 ? -0.6 : -0.9, testaPitch: 0.14 + 0.12 * rampa(i.t, 5.4, 5.8), zampaAlta: Math.sin((passo(i.t) % 1) * Math.PI) * 1.4, pena: rampa(i.t, 5.3, 5.7), orecchie: [0.5 * rampa(i.t, 5.3, 5.7), 0.5 * rampa(i.t, 5.3, 5.7)] } }],
    ombre: (i) => (i.taglio.n ? [] : [{ x: xRocco(i.q), y: 1206, a: 400, b: 50, forza: 0.6 }]),
    cose(i) {
      if (i.taglio.n) return [{ tipo: "stormo", piano: "lontano", p: 0.5, dati: { u: i.t - CRACK - 0.2 } }, { tipo: "ramo", dati: { u: i.q - CRACK, x: 1500 } }, { tipo: "schegge", dati: { u: i.q - CRACK, x: 1500 } }];
      const fronte = xRocco(i.q) - 270;
      return [
        { tipo: "canne", piano: "dietro", dati: { da: 1170, a: 1870, y: 1180, quante: 30, seme: 12, fronte, verso: -1 } },
        { tipo: "canne", dati: { da: 1200, a: 1830, y: 1232, quante: 13, seme: 5, alte: 370, fronte, verso: -1 } },
      ];
    },
  },
};
