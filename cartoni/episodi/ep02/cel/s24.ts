// s24 · Di là (p.15): Rocco scende e la barca salta su, leggera. Brénta indica col muso dove l'acqua si fa stretta.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { ombraSotto } from "../../../cel/cast/rocco/moto";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { ACQUA, QUI, accosto, cammina, ombreQui, roccoA, terra } from "./approdo";
import { att, brentaSta, luceLago, ombraDi, zaraSta } from "./vespro";

/** Quando le zampe di dietro lasciano il legno. */
const GIU = 1.15;
const scende = (t: number) => cammina(t, { da: -0.6, durata: 3, passi: 4, yaw: 1.2 });
const xRocco = (t: number) => 1590 + scende(t).dx;
const barca = (i: Istante) => {
  const u = i.t - GIU;
  // si alza di scatto, dondola, si calma
  const salto = u > 0 ? Math.exp(-1.5 * u) * Math.cos(5.5 * u) : 1;
  return accosto(i, { carico: 0.12 + (u > 0 ? 1.6 : 0.88) * salto, onda: 0.5 + (u > 0 ? 1.3 * Math.exp(-u) : 0) });
};

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_approdo",
    fondale: fondaleFilm("ep02", "s24"),
    peso: true,
    inerzia: true,
    cielo: 1,
    tagli: [{ fino: 2.2, primoPiano: false }, { fino: 4.1, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [1560, 900, 0.68], a: [1600, 900, 0.7] }, { da: [740, 1010, 1.45], a: [760, 1005, 1.55] }, { da: [2380, 890, 0.72], a: [2380, 885, 0.8], morbida: true }]), i.mondo),
    luce: (i) => luceLago(i, "s24"),
    meteo: () => ({ vento: 0.2, nebbia: 0.2, luccichii: 0.5 }),
    attori(i) {
      const b = barca(i);
      const B = brentaSta(i, [1.2]);
      const Z = zaraSta(i, [1.7, 6.2]);
      if (i.taglio.n === 2)
        return [
          att("rocco", { x: QUI.rocco - 210, y: terra(QUI.rocco) }, { ...roccoA(i, 2.55), testaYaw: 2.3 }),
          att("zara", { x: QUI.zara + 200, y: terra(QUI.zara) + 20 }, { ...Z, yaw: -2.6, testaYaw: -2.5, coda: 0.4 }),
        ];
      const T = scende(i.t);
      const x = xRocco(i.t);
      // il muso va di là, e gli occhi con lui
      const di = rampa(i.t, 2.4, 2.9);
      return [
        // le zampe di dietro sono ancora sul legno: sotto lo scafo non si vede niente
        // metà sul legno e metà a riva: il motore non lo pende sul terreno, e sotto lo scafo non si vede niente
        att("rocco", { x, y: terra(QUI.rocco) - (1 - rampa(i.t, GIU - 0.3, GIU + 0.5)) * 20, finoA: ACQUA }, { ...roccoA(i, 1.2, [2]), ...T.posa }, { appoggia: false }),
        att("brenta", b.poppa, { ...B, yaw: b.yaw, testaYaw: lerp(1.0, 1.25, di), testaPitch: -0.16 * di, gx: 0.6, gy: -0.2 * di }),
        att("zara", { x: QUI.zara + 220, y: terra(QUI.zara) + 20 }, { ...Z, coda: 0.4, yaw: -0.6, testaYaw: -0.6 }),
      ];
    },
    ombre: (i) => (i.taglio.n === 2 ? ombreQui(2.55, -210, 200) : [...ombraSotto(Math.max(1990, xRocco(i.q)), terra(2000), 1.2), ombraDi(QUI.zara + 220, terra(QUI.zara) + 20)]),
    cose: (i) => (i.taglio.n === 2 ? [] : [barca(i).dietro, barca(i).davanti]),
  },
  {
    gesti: [
      { chi: "zara", gesto: "allerta", su: "le voci si fanno", dopo: 0.5, forza: 0.6 },
    ],
  },
// il fumo no: qui esce dietro la testa di Zara
), { senza: ["fumo"] });
