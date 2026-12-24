// s10 · Erano tanti (p.6): muso contro muso con la piccola; poi i musi, uno dopo l'altro; poi lei, molto dritta.
import { type PosaLince } from "../../../cel/cast/lince/posa";
import { MOLO } from "../../../cel/luoghi/vespro_molo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { att, cenno, ciglia, frase, linceSta, luceLago, ombraDi, zaraSta } from "./vespro";

const Y = MOLO.y + 6;
const X_ZARA = 2620;
/** Lei in mezzo alla fila: la prima lince deve stare ancora sulle assi. */
const FILA = 2960;
const PICCOLA = 2980;
const MADRE = 3400;
/** I musi che conta: tutti la guardano, e tutti sono quasi il suo. */
const MUSI = [
  { x: 2100, seme: 1, su: 0 },
  { x: 2440, seme: 4, su: 1 },
  { x: 2790, seme: 2, su: 0 },
  { x: 3130, seme: 6, su: 1 },
  { x: 3480, seme: 3, su: 0 },
];

/** La piccola: la fissa, piega la testa; la madre la richiama e lei va. */
function piccola(i: Istante): { x: number; posa: PosaLince } {
  const fine = frase(i, "Una lince piccola").a;
  const via = rampa(i.t, fine + 0.75, fine + 1.4);
  const guarda = rampa(i.t, 1.6, 2.2) - rampa(i.t, 3.2, 3.8);
  return {
    x: PICCOLA,
    posa: { ...linceSta(i, 8, [2.7, 5]), piccola: 1, yaw: lerp(-0.8, 0.5, via), testaYaw: lerp(-0.95, 0.85, via), testaRoll: 0.16 * guarda, testaPitch: -0.14 * (1 - via), sorpresa: 0.5 * (1 - via), pup: 0.62, gx: -0.3 * (1 - via), gy: -0.2 },
  };
}

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_molo",
    fondale: fondaleFilm("ep02", "s10"),
    peso: true,
    inerzia: true,
    cielo: 2,
    tagli: [
      { fino: 3.6, fuoco: "figure", primoPiano: false },
      { fino: 7.4, primoPiano: false },
      { fino: 12.0, fuoco: "figure", primoPiano: false },
      { fino: 99, primoPiano: false },
    ],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [(X_ZARA + PICCOLA) / 2 - 20, 1000, 1.5], a: [(X_ZARA + PICCOLA) / 2, 1005, 1.66] },
          { da: [2970, 1000, 1.0], a: [3000, 1000, 1.06] },
          // si passa davanti ai musi come li conta lei: dal basso, uno alla volta
          { da: [2260, 975, 1.65], a: [3300, 975, 1.65], morbida: true },
          { da: [FILA, 1010, 1.35], a: [FILA, 965, 0.92], morbida: true },
        ]),
        i.mondo,
      ),
    luce: (i) => luceLago(i, "s10"),
    meteo: () => ({ vento: 0.2, nebbia: 0.2, luccichii: 0.35 }),
    attori(i): Attore[] {
      const { t } = i;
      if (i.taglio.n === 2)
        return MUSI.map((m) => att("lince", { x: m.x, y: Y - 10 * m.su }, { ...linceSta(i, m.seme, [8.9 + m.seme * 0.35, 11.2 + m.seme * 0.2]), inPiedi: m.su, yaw: 0.35 * Math.sin(m.seme * 2), testaYaw: 0.1 + ondeggia(t * 0.4, m.seme) * 0.12, testaPitch: 0.1, gx: 0, gy: 0.25 }));
      const E = zaraSta(i, [2.2, 6.9, 14.4, 16.9]);
      if (i.taglio.n === 3) {
        // si tiene dritta: il collo su, il mento su; poi gli occhi vanno da una parte e dall'altra
        const conta = frase(i, "li contò");
        const g = rampa(t, conta.da + 0.2, conta.da + 0.6) - 2 * rampa(t, conta.da + 1.3, conta.da + 1.7) + rampa(t, conta.a + 0.5, conta.a + 1);
        const dritta = rampa(t, conta.a - 0.2, conta.a + 0.7);
        const lato = (x: number, seme: number, d: 1 | -1, scala: number, y = Y - 22): Attore => ({ ...att("lince", { x, y }, { ...linceSta(i, seme, [14 + seme * 0.3]), inPiedi: 1, yaw: 0.95 * d, testaYaw: 0.8 * d, testaPitch: 0.2, gy: 0.4 }), scala });
        return [
          lato(FILA - 870, 1, 1, 1.12), lato(FILA + 870, 4, -1, 1.12), lato(FILA - 520, 2, 1, 1.18), lato(FILA + 530, 6, -1, 1.18),
          att("zara", { x: FILA, y: Y + 6 }, { ...E, inPiedi: 1, yaw: 0.25, testaYaw: 0.1 + 0.22 * g, testaPitch: -0.05 - 0.08 * dritta, gx: 0.6 * g, gy: -0.15, collo: 0.3 + 0.6 * dritta, orecchie: [E.orecchie[0] + 0.35 * (1 - dritta), E.orecchie[1] + 0.35 * (1 - dritta)], sorriso: -0.15, coda: 0.2 }),
        ];
      }
      const p = piccola(i);
      const fine = frase(i, "Una lince piccola").a;
      return [
        att("lince", { x: MADRE, y: Y - 12 }, { ...linceSta(i, 9, [5.2]), inPiedi: 1, yaw: -0.75, testaYaw: -0.85, testaPitch: 0.18 + 0.16 * cenno(t, fine + 0.1, 0.9), gy: 0.3 }),
        att("zara", { x: X_ZARA, y: Y + 8 }, { ...E, inPiedi: 1, yaw: 0.9, testaYaw: 0.95, testaPitch: 0.08, gx: 0.4, gy: 0.15, sorpresa: 0.15, chiuso: ciglia(i, "zara", [2.9, 6.9]), orecchie: [E.orecchie[0] + 0.12, E.orecchie[1] + 0.12] }),
        { ...att("lince", { x: p.x, y: Y + 14 }, p.posa), scala: 0.6 },
      ];
    },
    ombre: (i) => (i.taglio.n === 2 ? MUSI.map((m) => ombraDi(m.x, Y, 190)) : i.taglio.n === 3 ? [-870, -520, 0, 530, 870].map((d) => ombraDi(FILA + d, d ? Y - 22 : Y + 6, d ? 220 : 190)) : [ombraDi(X_ZARA, Y + 8, 210), ombraDi(PICCOLA, Y + 14, 115), ombraDi(MADRE, Y - 12, 215)]),
  },
  {
    gesti: [
      { chi: "zara", gesto: "malinconia", su: "ma no", dopo: 0.3 },
    ],
  },
));
