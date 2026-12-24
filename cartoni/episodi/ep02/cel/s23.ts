// s23 · Anche a loro (p.14): tòc tòc sul bordo, come al molo. Zara lo sente nelle zampe. E si riparte.
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { RIPOSO, tocca, traMani } from "../../../cel/cast/lontra/gesti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { ANDATURA, FERMA, LEGNO, VOGATA, assi, brentaSta, centro, equipaggio, frase, inBarca, inMezzo, luceLago, quando, roccoFermo, zaraSta } from "./vespro";

/** I due colpetti, prima delle parole. */
const TOC = 2.8;
const riparte = (i: Istante) => frase(i, "Zara lo sentì").a - 0.2;
const barca = (i: Istante) => {
  if (i.taglio.n < 2) return inMezzo(i);
  const u = Math.max(0, i.t - riparte(i));
  return inBarca(i, { x: FERMA + ANDATURA * (u - 1.2 * (1 - Math.exp(-u / 1.2))), y: ACQUA - 40, scala: 0.72, fase: 0.75 + u / VOGATA, fermo: 1 - rampa(i.t, riparte(i) - 1, riparte(i)), onda: 0.6 });
};

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_largo",
    fondale: fondaleFilm("ep02", "s23"),
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [{ fino: 4.5, fuoco: "figure", primoPiano: false }, { fino: 8.5, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera(i) {
      const c = centro(FERMA);
      return respiro(perTaglio(i, [{ da: [(c.zara.x + c.brenta.x) / 2 - 20, c.brenta.y - 290, 1.78], a: [c.brenta.x + 130, c.brenta.y - 255, 1.7] }, { da: [LEGNO.x, LEGNO.y + 60, 1.5], a: [LEGNO.x, LEGNO.y + 40, 1.7] }, { da: [FERMA, 960, 0.86], a: [FERMA + 60, 910, 0.68], morbida: true }]), i.mondo);
    },
    luce: (i) => luceLago(i, "s23"),
    meteo: () => ({ vento: 0.12, nebbia: 0.2, luccichii: 0.5 }),
    attori(i) {
      if (i.taglio.n === 1) return [];
      const b = barca(i);
      const B = brentaSta(i, [1.4, 9.4]);
      const batte = rampa(i.t, TOC - 0.9, TOC - 0.35);
      const ascolta = rampa(i.t, TOC + 0.6, TOC + 1.2);
      return equipaggio(b, {
        rocco: roccoFermo(i, [2, 10]),
        brenta:
          i.taglio.n === 0
            ? { ...B, yaw: 0.6, testaYaw: lerp(0.6, 0.4, ascolta), testaPitch: 0.2 * ascolta, testaRoll: B.testaRoll! + 0.3 * ascolta, gy: 0.4 * ascolta, chiuso: Math.max(B.chiuso, 0.4 * ascolta), mani: traMani(RIPOSO, [RIPOSO[0], tocca(i.t, TOC + 0.05, [52, -78, 44])], batte), china: 0.16 * batte }
            : { ...B, ...b.voga(), yaw: b.yaw, testaYaw: 1, gx: 0.3, sorriso: 0.5 },
        zara: { ...zaraSta(i, [1.9, 9]), yaw: i.taglio.n ? 0.6 : -0.45, testaYaw: i.taglio.n ? 0.75 : -0.6, testaPitch: 0.1 * ascolta, gx: i.taglio.n ? 0.4 : -0.4, gy: 0.3 * ascolta, sorriso: 0.3 },
      });
    },
    cose(i): Cosa[] {
      if (i.taglio.n !== 1) return [barca(i).dietro, barca(i).davanti];
      // il legno risponde: un tremito piccolo, e le dita che si allargano per sentirlo
      const u = i.t - quando(i, "la barca diceva");
      const si = rampa(u, 0, 0.35) * (1 - rampa(u, 0.9, 2));
      const zampa = (x: number, angolo: number): Cosa => ({ tipo: "zampa", dati: { x: LEGNO.x + x, y: LEGNO.y + 40 + 3 * si * Math.sin(i.t * 19), angolo, preme: 0.3 + 0.6 * si, scala: 1.05 } });
      return [assi(i, 0.6 * si * Math.sin(i.t * 7)), zampa(-120, 0.12), zampa(130, -0.12)];
    },
  },
  {
    gesti: [
      { chi: "zara", gesto: "sollievo", su: "diceva di sì", dopo: 0.3 },
    ],
  },
));
