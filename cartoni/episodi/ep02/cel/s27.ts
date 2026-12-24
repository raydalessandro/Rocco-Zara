// s27 · Uno che rispondeva (p.16): la zampa trova i due nodi, uno accanto all'altro. Poi lei che cammina, e quasi sorride.
import { NODI, NODO_BRENTA, puntoCorda } from "../../../cel/inserti/corda";
import { passoZara } from "../../../cel/cast/zara/posa";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Cosa, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { terra } from "./approdo";
import { att, luceLago, ombraDi, quando, zaraSta } from "./vespro";

const TAVOLA = { x: 2400, y: 900 };
const [TX, TY] = puntoCorda(NODI[7]);
const [BX, BY] = puntoCorda(NODO_BRENTA);
const YAW = 0.95;
/** Quanto va veloce, al passo. */
const VA = 150;

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_approdo",
    fondale: fondaleFilm("ep02", "s27"),
    peso: true,
    inerzia: true,
    cielo: 1,
    tagli: [{ fino: 6.25, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [TAVOLA.x + TX + 20, TAVOLA.y + TY + 40, 1.3], a: [TAVOLA.x + BX - 20, TAVOLA.y + BY + 20, 1.75], morbida: true }, { da: [2420 + VA * (i.t - 6), 960, 1.35], a: [2420 + VA * (i.t - 6), 950, 1.5] }]), i.mondo),
    luce: (i) => luceLago(i, "s27"),
    meteo: () => ({ vento: 0.2, nebbia: 0.25, luccichii: 0.4 }),
    attori(i) {
      if (i.taglio.n === 0) return [];
      const x = 2400 + VA * (i.t - 6);
      return [att("zara", { x, y: terra(x) + 20 }, { ...zaraSta(i), inPiedi: 1, passo: passoZara((VA * (i.t - 6)) / Math.sin(YAW)) + 0.001, ampiezza: 0.8, yaw: YAW, testaYaw: 0.7, coda: 0.7, gx: 0.2, sorriso: 0.15 + 0.3 * rampa(i.t, 7, 8) })];
    },
    ombre: (i) => (i.taglio.n ? [ombraDi(2400 + VA * (i.q - 6), terra(2400) + 20)] : []),
    cose(i): Cosa[] {
      if (i.taglio.n) return [];
      // prima il nodo di Toraki, poi scivola su quello nuovo, e ci resta
      const arriva = rampa(i.t, 0.3, 1.4);
      const di = rampa(i.t, quando(i, "ce n'era uno") - 0.6, quando(i, "ce n'era uno") + 0.3);
      const x = TAVOLA.x + lerp(TX, BX, di) + 6;
      const y = TAVOLA.y + lerp(TY, BY, di) + 100;
      return [
        { tipo: "pietra", piano: "dietro", dati: { ...TAVOLA, liscia: true } },
        { tipo: "corda", dati: { ...TAVOLA, nuovi: [{ u: NODO_BRENTA, fatto: 1 }] } },
        { tipo: "zampa", dati: { x, y: y + 420 * (1 - arriva), angolo: -0.12, preme: 0.35 * arriva, alza: 1 - arriva + 0.5 * Math.sin(Math.PI * di) } },
      ];
    },
  },
  {
    gesti: [
      { chi: "zara", gesto: "tenerezza", su: "uno che rispondeva", dopo: 0.2 },
    ],
  },
));
