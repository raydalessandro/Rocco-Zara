// s21 · Il nodo non si mosse (p.13): Brénta pesa la corda e parla; poi uno strappo secco, da lavoro.
import { NODI, NODO_BRENTA, puntoCorda } from "../../../cel/inserti/corda";
import { strappo } from "../../../cel/inserti/zampe_brenta";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { FERMA, LEGNO, assi, brentaSta, centro, equipaggio, inMezzo, luceLago, quando, roccoFermo, zaraSta } from "./vespro";

const macro = (i: Istante) => i.taglio.n === 1 || i.taglio.n === 2;
const [NX, NY] = puntoCorda(NODI[7]);
const [LX, LY] = puntoCorda(0.72);

export const regia: Regia = recita(
  {
    luogo: "vespro_largo",
    fondale: fondaleFilm("ep02", "s21"),
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [
      { fino: 3.15, fuoco: "figure", primoPiano: false },
      { fino: 8.2, fuoco: "figure", primoPiano: false },
      { fino: 13.5, fuoco: "figure", primoPiano: false },
      { fino: 99, fuoco: "figure", primoPiano: false },
    ],
    camera(i) {
      const c = centro(FERMA);
      return respiro(
        perTaglio(i, [
          { da: [c.brenta.x + 160, c.brenta.y - 290, 1.6], a: [c.brenta.x + 150, c.brenta.y - 290, 1.72] },
          { da: [LEGNO.x + LX - 60, LEGNO.y + LY + 20, 1.35], a: [LEGNO.x + LX - 160, LEGNO.y + LY + 20, 1.45] },
          { da: [LEGNO.x + NX + 50, LEGNO.y + NY + 10, 1.5], a: [LEGNO.x + NX + 40, LEGNO.y + NY, 1.95] },
          { da: [c.brenta.x + 160, c.brenta.y - 300, 1.75], a: [c.brenta.x + 170, c.brenta.y - 300, 1.85] },
        ]),
        i.mondo,
      );
    },
    luce: (i) => luceLago(i, "s21"),
    meteo: () => ({ vento: 0.05, nebbia: 0.25, luccichii: 0.2 }),
    attori(i) {
      if (macro(i)) return [];
      const b = inMezzo(i);
      const B = brentaSta(i, [2.9, 14.3]);
      const Z = zaraSta(i, [2.8]);
      // prima dice, guardando la corda; poi alza gli occhi: tiene
      const su = i.taglio.n === 0 ? rampa(i.t, 1.7, 2.4) : rampa(i.t, 13.6, 14.2);
      return equipaggio(b, {
        rocco: roccoFermo(i, [1.1]),
        brenta: { ...B, yaw: 0.6, testaYaw: lerp(0.45, 0.65, su), testaPitch: lerp(0.32, 0, su), gx: 0.35 * su, gy: lerp(0.7, 0, su), sorriso: 0.25 + 0.2 * su },
        zara: { ...Z, yaw: -0.45, testaYaw: -0.6, testaPitch: 0.04, gx: -0.4, gy: 0.1, posato: 1, involto: 0, orecchie: [0.12, 0.12], sorriso: 0.1, sorpresa: i.taglio.n === 0 ? 0.25 * rampa(i.t, 1.5, 2) : 0 },
      });
    },
    cose(i): Cosa[] {
      if (!macro(i)) return [inMezzo(i).dietro, inMezzo(i).davanti];
      if (i.taglio.n === 1) return [assi(i), { tipo: "corda", dati: { ...LEGNO, y: LEGNO.y - 6 * Math.sin(i.t * 1.6) } }, { tipo: "zampe_brenta", dati: { x: LEGNO.x + LX, y: LEGNO.y + LY - 6 * Math.sin(i.t * 1.6), gesto: "pesa", u: (i.taglio.u * 1.5) % 1 } }];
      // lo strappo cade su «colpetto secco»: a metà del gesto
      const K = quando(i, "secco") + 0.1;
      const u = clamp((i.t - K) / 3.6 + 0.36);
      const T = strappo(u);
      return [assi(i), { tipo: "corda", dati: { ...LEGNO, y: LEGNO.y - 5 * T, tira: T } }, { tipo: "zampe_brenta", dati: { x: LEGNO.x + puntoCorda(NODO_BRENTA + 0.05, T)[0], y: LEGNO.y + puntoCorda(NODO_BRENTA + 0.05, T)[1] - 5 * T, gesto: "strappa", u } }];
    },
  },
  {
    gesti: [
      { chi: "zara", gesto: "capisce", su: "la zampa sopra", dopo: 0.5 },
    ],
  },
);
