// s13 · Il pesce sbagliato (p.9): il lago larghissimo, un lampo azzurro, il tuffo. E riemerge con niente.
import { battito } from "../../../cel/cast/cecca/ali";
import type { PosaMartin } from "../../../cel/cast/martin/posa";
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { ANDATURA, brentaSta, equipaggio, inBarca, luceLago, quando, roccoFermo, zaraSta } from "./vespro";

const X0 = 1500;
const xBarca = (i: Istante) => X0 + ANDATURA * i.t;
/** Nel campo larghissimo la barca è lontana, e minuscola. */
const LONTANA = { y: ACQUA - 120, scala: 0.5 };
const barca = (i: Istante) => inBarca(i, { x: xBarca(i), y: ACQUA, ...(i.taglio.n ? {} : LONTANA) });
/** Lo schiocco dell'acqua, su «Si tuffò». */
const tuffo = (i: Istante) => quando(i, "Si tuffò") + 0.45;
/** Dove si tuffa: davanti alla prua, un poco più in qua. */
const buco = (i: Istante) => ({ x: X0 + ANDATURA * tuffo(i) + 1010, y: ACQUA + 95 });
const prua = (i: Istante) => {
  const p = barca(i).posto(0.985, 0, 214);
  return { x: p.x + 8, y: p.y };
};

function lui(i: Istante): Attore | null {
  const { t } = i;
  const K = tuffo(i);
  const B = buco(i);
  const m = (x: number, y: number, posa: PosaMartin, scala = 1.15): Attore => ({ chi: "martin", x, y, posa, scala, appoggia: false });
  if (t < K) {
    // li accompagna: basso sull'acqua, più svelto di loro; poi su, e giù a capofitto
    const u = clamp((t - 1.2) / (K - 1.2));
    if (t < 1.2) return null;
    const su = rampa(t, K - 1.1, K - 0.5);
    const giu = clamp((t - K + 0.45) / 0.45);
    const f = t * 4.6;
    if (!i.taglio.n) return m(X0 - 560 + 300 * (t - 1.2), ACQUA + 10 - 14 * Math.sin(t * 1.7) - battito(f) * 4, { yaw: 1.35, busto: 1, ali: 1, colpo: battito(f), raccolte: 1 }, 0.95);
    return m(lerp(X0 - 700, B.x, u), ACQUA - 90 - 200 * su + (290 + 95) * giu * giu - battito(f) * 6 * (1 - giu), { yaw: 1.35, busto: 1, tuffo: rampa(giu, 0, 0.35), ali: 1, colpo: lerp(battito(f), 0.35, rampa(giu, 0, 0.3)), raccolte: 1 });
  }
  const u = t - K - 0.95;
  if (u < 0) return null;
  const p = prua(i);
  if (u < 1.5) {
    const k = rampa(u, 0, 1.45);
    return m(lerp(B.x - 20, p.x, k), lerp(B.y - 10, p.y, k) - Math.sin(Math.PI * k) * 90 - battito(u * 4.4) * 6 * (1 - k), { yaw: -1.2, busto: 1 - rampa(u, 1.05, 1.45), ali: 1 - rampa(u, 1.2, 1.5), colpo: battito(u * 4.4), raccolte: 1, bagnato: 1 }, 1.35);
  }
  // offeso: guarda l'acqua, poi da un'altra parte, col becco in su; e si scrolla
  const offesa = quando(i, "un'aria offesa");
  const via = rampa(t, offesa + 0.2, offesa + 0.45);
  const scrolla = rampa(t, offesa - 0.9, offesa - 0.8) * (1 - rampa(t, offesa - 0.4, offesa - 0.2));
  const barato = rampa(t, quando(i, "avesse barato"), quando(i, "avesse barato") + 0.2);
  return m(p.x, p.y, { yaw: -0.5, testaYaw: lerp(-0.7, 0.75, via) - 1.2 * barato * (1 - rampa(t, i.durata - 2.3, i.durata - 2)), testaPitch: lerp(0.35, -0.3, via) + 0.5 * barato, testaRoll: 0.25 * scrolla * Math.sin(t * 38), resp: Math.sin(t * 5), bagnato: 1 }, 1.35);
}

export const regia: Regia = popola(recita({
  luogo: "vespro_largo",
  fondale: fondaleFilm("ep02", "s13"),
  peso: true,
  inerzia: true,
  cielo: 3,
  tagli: [
    { fino: 4.5, primoPiano: false },
    { fino: 8.1, primoPiano: false },
    { fino: 99, fuoco: "figure", primoPiano: false },
  ],
  camera(i) {
    const x = xBarca(i);
    const p = X0 + ANDATURA * i.t;
    return respiro(perTaglio(i, [{ da: [x + 200, 890, 0.61], a: [x + 240, 900, 0.66] }, { da: [p + 700, 1010, 0.9], a: [p + 700, 1030, 0.98], morbida: true }, { da: [p + 340, ACQUA - 330, 1.05], a: [p + 400, ACQUA - 345, 1.16] }]), i.mondo);
  },
  luce: (i) => luceLago(i, "s13"),
  meteo: () => ({ vento: 0.15, nebbia: 0.25, luccichii: 0.5 }),
  attori(i) {
    const b = barca(i);
    const B = brentaSta(i, [4.2, 9.3]);
    const segue = rampa(i.t, tuffo(i) - 1.4, tuffo(i) - 0.8);
    const l = lui(i);
    return [
      ...equipaggio(b, {
        rocco: { ...roccoFermo(i, [3.4, 9.9]), gx: 0.1 + 0.5 * segue },
        zara: { ...zaraSta(i, [2.8, 7.1, 11.9]), yaw: 0.9, testaYaw: 0.9, testaPitch: 0.02, gx: 0.4, gy: 0, sorriso: 0.2 + 0.3 * segue },
        brenta: { ...B, ...b.voga(), yaw: b.yaw, testaYaw: 1.0, testaPitch: 0, gx: 0.3 },
      }),
      ...(l ? [l] : []),
    ];
  },
  cose(i) {
    const b = barca(i);
    const u = i.t - tuffo(i);
    const B = buco(i);
    return [b.dietro, b.davanti, { tipo: "tuffo", dati: { ...B, u, scala: 1.05 } }, { tipo: "tuffo", dati: { x: B.x - 20, y: B.y - 4, u: u - 0.95, scala: 0.5 } }];
  },
}), { senza: ["barca"] });
