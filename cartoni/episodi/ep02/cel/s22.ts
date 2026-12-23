// s22 · Il vostro tiene (p.13): le zampe annodano da sole; gli occhi stanno su Zara. Poi le due, di fronte.
import { NODO_BRENTA, puntoCorda } from "../../../cel/inserti/corda";
import { annoda } from "../../../cel/cast/lontra/gesti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { FERMA, LEGNO, assi, brentaSta, centro, equipaggio, frase, inMezzo, luceLago, roccoFermo, zaraSta } from "./vespro";

const [BX, BY] = puntoCorda(NODO_BRENTA);
const macro = (i: Istante) => i.taglio.n === 2 || i.taglio.n === 4;

export const regia: Regia = recita(
  {
    luogo: "vespro_largo",
    fondale: fondaleFilm("ep02", "s22"),
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [
      { fino: 4.6, fuoco: "figure", primoPiano: false },
      { fino: 7.7, fuoco: "figure", primoPiano: false },
      { fino: 11.5, fuoco: "figure", primoPiano: false },
      { fino: 13.8, fuoco: "figure", primoPiano: false },
      { fino: 16.3, fuoco: "figure", primoPiano: false },
      { fino: 99, fuoco: "figure", primoPiano: false },
    ],
    camera(i) {
      const c = centro(FERMA);
      return respiro(
        perTaglio(i, [
          { da: [c.brenta.x + 170, c.brenta.y - 295, 1.6], a: [c.brenta.x + 150, c.brenta.y - 300, 1.75] },
          { da: [c.zara.x - 100, c.zara.y - 330, 2.0], a: [c.zara.x - 70, c.zara.y - 335, 2.15] },
          { da: [LEGNO.x + BX, LEGNO.y + BY + 20, 1.45], a: [LEGNO.x + BX, LEGNO.y + BY + 20, 1.6] },
          { da: [c.brenta.x + 150, c.brenta.y - 290, 1.95], a: [c.brenta.x + 170, c.brenta.y - 305, 2.1] },
          { da: [LEGNO.x + BX - 60, LEGNO.y + BY, 1.9], a: [LEGNO.x + BX - 60, LEGNO.y + BY, 2.05] },
          { da: [(c.zara.x + c.brenta.x) / 2 - 40, c.brenta.y - 290, 1.6], a: [(c.zara.x + c.brenta.x) / 2 - 20, c.brenta.y - 290, 1.78] },
        ]),
        i.mondo,
      );
    },
    luce: (i) => luceLago(i, "s22"),
    meteo: () => ({ vento: 0.05, nebbia: 0.25, luccichii: 0.2 }),
    attori(i) {
      if (macro(i)) return [];
      const b = inMezzo(i);
      const B = brentaSta(i, [4.1, 14.9, 20.3]);
      const Z = zaraSta(i, [2.1, 7, 17.7]);
      const lavora = i.taglio.n === 3;
      const cara = rampa(i.t, frase(i, "trasporta cose care").da + 0.6, frase(i, "trasporta cose care").a + 0.2);
      const grazie = frase(i, "Grazie");
      const g = rampa(i.t, grazie.da - 0.5, grazie.a + 0.2);
      return equipaggio(b, {
        rocco: roccoFermo(i, [3, 16.9]),
        brenta: { ...B, yaw: 0.6, testaYaw: 0.66, testaPitch: 0.02 + 0.07 * rampa(i.t, grazie.a + 0.2, grazie.a + 0.8), gx: 0.4, gy: 0, ...(lavora ? { mani: annoda(i.t).mani } : {}), sorriso: 0.3 + 0.35 * g, felice: 0.35 * g },
        zara: { ...Z, yaw: -0.45, testaYaw: -0.6, testaPitch: lerp(0.02, -0.04, g), gx: -0.4, gy: 0, posato: 1, involto: 0, orecchie: [Z.orecchie[0] + 0.2, Z.orecchie[1] + 0.2], pup: 0.5 + 0.12 * cara, sorriso: 0.1 + 0.2 * cara + 0.3 * g, felice: 0.25 * rampa(i.t, grazie.a, grazie.a + 0.5) },
      });
    },
    cose(i): Cosa[] {
      if (!macro(i)) return [inMezzo(i).dietro, inMezzo(i).davanti];
      const p = { x: LEGNO.x + BX, y: LEGNO.y + BY };
      if (i.taglio.n === 4) return [assi(i), { tipo: "corda", dati: { ...LEGNO, nuovi: [{ u: NODO_BRENTA, fatto: 1 }] } }];
      const u = clamp(lerp(0.02, 1, i.taglio.u));
      return [assi(i), { tipo: "corda", dati: { ...LEGNO } }, { tipo: "zampe_brenta", dati: { ...p, gesto: "annoda", u } }];
    },
  },
  {
    gesti: [
      { chi: "zara", gesto: "tenerezza", su: "trasporta cose care", dopo: 0.8 },
      { chi: "brenta", gesto: "tenerezza", su: "Grazie", dopo: 0.7 },
    ],
  },
);
