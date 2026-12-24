// s25 · Una storia vera (p.15): Rocco si guarda le zampe vuote. Brénta ha già i remi in acqua, e sorride da lontano.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { ACQUA, QUI, accosto, ombreQui, roccoA, terra } from "./approdo";
import { VOGATA, att, brentaSta, cenno, frase, inBarca, luceLago, quando, zaraSta } from "./vespro";

const VIA = 4;
/** I remi in acqua mentre lei parla; poi, all'ultimo taglio, è già lontana. */
const barca = (i: Istante) => {
  if (i.taglio.n < VIA) return accosto(i, { fermo: 1 - rampa(i.t, 7.4, 8.4), fase: 0.3 + 0.03 * Math.sin(i.mondo) });
  const u = i.t - i.taglio.da;
  return inBarca(i, { x: 1060 - 26 * u, y: ACQUA - 130 - 5 * u, scala: 0.5 - 0.012 * u, yaw: -2.0, carico: 0.12, onda: 0.6, fase: u / VOGATA });
};

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_approdo",
    fondale: fondaleFilm("ep02", "s25"),
    peso: true,
    inerzia: true,
    cielo: 1,
    tagli: [
      { fino: 4.1, primoPiano: false },
      { fino: 6.6, fuoco: "figure", primoPiano: false },
      { fino: 9.5, fuoco: "figure", primoPiano: false },
      { fino: 16.2, primoPiano: false },
      { fino: 99, primoPiano: false },
    ],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2280, 900, 0.8], a: [2260, 900, 0.88] },
          { da: [2040, 800, 1.1], a: [2020, 790, 1.18] },
          { da: [720, 1010, 1.5], a: [710, 1005, 1.65] },
          { da: [1560, 910, 0.68], a: [1450, 925, 0.75], morbida: true },
          { da: [1540, 900, 0.68], a: [1530, 900, 0.72] },
        ]),
        i.mondo,
      ),
    luce: (i) => luceLago(i, "s25"),
    meteo: () => ({ vento: 0.2, nebbia: 0.2, luccichii: 0.5 }),
    attori(i) {
      const b = barca(i);
      const R = roccoA(i, -0.7, [3.9, 7.2, 12.6]);
      const B = brentaSta(i, [8, 13.2, 19.4]);
      const Z = zaraSta(i, [2.6, 6, 14]);
      const via = i.taglio.n === VIA;
      // cerca: una zampa, l'altra, poi lei; e gli occhi tornano su, un po' in pena
      const cerca = rampa(i.t, 0.9, 1.6) * (1 - rampa(i.t, 3.3, 4.1));
      const la = Math.sin((i.t - 1.2) * 2.2);
      const offre = frase(i, "Posso reggerti");
      const ride = cenno(i.t, quando(i, "regge da solo") + 0.6, 2.4);
      const rocco = via
        ? { ...roccoA(i, -2.5), testaYaw: -2.1 }
        : { ...R, testaYaw: lerp(-0.65, -0.35 + 0.18 * la, cerca), testaPitch: lerp(0.1, 0.5, cerca), gx: lerp(-0.3, 0.3 * la, cerca), gy: 0.8 * cerca, pena: 0.35 * rampa(i.t, 1.4, 2.2) * (1 - rampa(i.t, offre.da - 0.4, offre.da)), sorriso: 0.25 * rampa(i.t, offre.da - 0.3, offre.a) };
      return [
        att("rocco", { x: QUI.rocco, y: terra(QUI.rocco) }, rocco),
        att("brenta", b.poppa, { ...B, ...(b.voga()), yaw: b.yaw, testaYaw: via ? -0.75 : 0.95, testaPitch: via ? 0 : -0.05, gx: via ? 0.3 : 0.4, sorriso: 0.4 + 0.4 * (via ? 1 : ride), felice: via ? 0.4 : 0.35 * ride }, { bordo: 0.9 * b.poppa.scala }),
        att("zara", { x: QUI.zara, y: terra(QUI.zara) + 20 }, via ? { ...Z, yaw: -2.5, testaYaw: -2.1, coda: 0.4 } : { ...Z, coda: 0.4, yaw: -0.6, testaYaw: -0.7, testaPitch: -0.1 * cerca, gx: -0.4, gy: -0.3 * cerca }),
      ];
    },
    ombre: (i) => ombreQui(i.taglio.n === VIA ? -2.5 : -0.7),
    cose: (i) => [barca(i).dietro, barca(i).davanti],
  },
  {
    gesti: [
      { chi: "rocco", gesto: "imbarazzo", su: "Non avevano niente", dopo: 0.1, forza: 0.8 },
      { chi: "rocco", gesto: "capisce", su: "regge da solo", dopo: 0.6 },
      { chi: "zara", gesto: "tenerezza", su: "una storia vera", dopo: 0.6 },
    ],
  },
// il fumo no: qui esce dietro la testa di Zara
), { senza: ["barca", "fumo"] });
