// s26 · Voci senza faccia (p.16): dietro la barca si fa un punto; davanti le rive si stringono, e i due ci vanno incontro.
import { passoZara } from "../../../cel/cast/zara/posa";
import { ombraSotto } from "../../../cel/cast/rocco/moto";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { ACQUA, cammina, roccoA, terra } from "./approdo";
import { VOGATA, att, brentaSta, frase, inBarca, luceLago, ombraDi, zaraSta } from "./vespro";

const DIETRO = 7.0;
/** La barca: piccola, poi minuta, poi acqua e basta. */
const barca = (i: Istante) => {
  const u = rampa(i.t, -1.5, frase(i, "acqua e basta").a + 0.6);
  return inBarca(i, { x: lerp(1420, 1240, u), y: lerp(ACQUA - 150, 1020, u), scala: 0.42 * Math.pow(0.12, u), yaw: -2.3, carico: 0.12, onda: 0.5, fase: i.mondo / VOGATA });
};
/** I due, di spalle, vanno via avvicinandosi un poco: in mezzo a loro, in fondo, le case da cui vengono le voci. */
const YAW = 2.55;
const dove = (t: number) => {
  const T = cammina(t, { da: DIETRO - 1.2, durata: 9, passi: 9, yaw: YAW });
  const x = 1840 + T.dx;
  const y = terra(2100) + T.dy;
  return { T, s: T.scala, x, y, xz: 2950 - T.dx, yz: y + 26 * T.scala };
};

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_approdo",
    fondale: fondaleFilm("ep02", "s26"),
    peso: true,
    inerzia: true,
    cielo: 1,
    tagli: [{ fino: DIETRO, primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 1.2 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [1480, 890, 0.7], a: [1330, 930, 0.86], morbida: true }, { da: [2380, 890, 0.74], a: [2390, 870, 0.82] }]), i.mondo),
    luce: (i) => luceLago(i, "s26"),
    meteo: () => ({ vento: 0.25, nebbia: 0.3, luccichii: 0.6 }),
    attori(i) {
      if (i.taglio.n === 0) {
        const b = barca(i);
        return [att("brenta", b.poppa, { ...brentaSta(i), ...b.voga(), yaw: b.yaw, testaYaw: b.yaw }, { bordo: 0.9 * b.poppa.scala })];
      }
      const { T, s, x, y, xz, yz } = dove(i.t);
      return [
        att("rocco", { x, y }, { ...roccoA(i, YAW), ...T.posa, testaYaw: 2.45 }, { scala: s }),
        att("zara", { x: xz, y: yz }, { ...zaraSta(i), inPiedi: 1, passo: passoZara(Math.hypot(T.dx, T.dy) / s) + 0.001, ampiezza: 1, yaw: -YAW, testaYaw: -2.5, coda: 0.6 }, { scala: s }),
      ];
    },
    ombre(i) {
      if (i.taglio.n === 0) return [];
      const { s, x, y, xz, yz } = dove(i.q);
      return [...ombraSotto(x, y, YAW), ombraDi(xz, yz, 200 * s)];
    },
    cose: (i) => (i.taglio.n === 0 ? [barca(i).dietro, barca(i).davanti] : []),
  },
  {
    gesti: [
      { chi: "zara", gesto: "allerta", su: "tante voci", dopo: 0.4, forza: 0.6 },
    ],
  },
), { senza: ["barca"] });
