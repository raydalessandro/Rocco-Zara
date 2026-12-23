// s18 · Le rane tacevano (p.14): un orecchio che si alza. Il canneto vuoto. Quattro secondi senza niente. Il suo respiro.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { type Attore, NOTTE_FONDA, PIANO, ombra, portatrice, quando, scena, zaraFerma } from "./comune";

const { b } = scena("s18");
const [tacevano, fiato] = b;
/** Il silenzio: dalla fine della frase, quattro secondi. */
const VUOTO = tacevano.a + 0.25;
const LEI = fiato.da - 0.9;
const X = 1150;
const Y = PIANO + 10;

export const regia: Regia = {
  luogo: "rivalba",
  fondale: "notteTempesta",
  cielo: 5,
  tagli: [
    { fino: VUOTO, primoPiano: false },
    { fino: LEI, luogo: "rive_basse", primoPiano: false },
    { fino: 99, fuoco: "figure", primoPiano: false },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1230, 1000, 1.15], a: [1210, 990, 1.35], morbida: true },
        { da: [1040, 990, 0.96], a: [1000, 990, 1.04] },
        { da: [1190, 905, 1.7], a: [1190, 895, 1.9], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => NOTTE_FONDA,
  // niente vento: nemmeno le canne
  meteo: () => ({ vento: 0.02, piena: 0.98 }),
  attori(i): Attore[] {
    const { t } = i;
    if (i.taglio.n === 1) return [];
    const uno = rampa(t, quando(tacevano, "accorse") - 0.1, quando(tacevano, "accorse") + 0.25);
    const due = rampa(t, tacevano.a - 0.3, tacevano.a);
    const Z = zaraFerma(i, 1, [1.3, fiato.da + 2.4]);
    // chiude gli occhi, e respira: dentro, fuori
    const qualcuno = quando(fiato, "qualcuno");
    const dentro = rampa(t, qualcuno - 0.5, qualcuno + 1);
    const fuori = rampa(t, qualcuno + 1.3, qualcuno + 3);
    const occhi = rampa(t, qualcuno - 0.7, qualcuno - 0.2) * (1 - rampa(t, qualcuno + 2.3, qualcuno + 2.9));
    const zara: Attore = {
      chi: "zara",
      x: X,
      y: Y,
      posa: {
        ...Z,
        coda: 0.25,
        testaYaw: i.taglio.n ? 0.55 : lerp(0.75, -0.35, rampa(t, tacevano.a - 0.4, tacevano.a + 0.3)),
        testaPitch: i.taglio.n ? -0.1 * dentro + 0.12 * fuori : 0.02,
        orecchie: i.taglio.n ? [-0.3, -0.3] : [lerp(0.15, -0.55, uno), lerp(0.2, -0.45, due)],
        resp: i.taglio.n ? -1 + 3.2 * dentro - 2.8 * fuori : Z.resp,
        chiuso: Math.max(occhi, i.taglio.n ? batti(t, [fiato.da + 0.3]) : Z.chiuso),
        sorriso: 0.12 * fuori,
        pup: 0.58,
      },
    };
    const ferma = (x: number, seme: number, porta: "cucciolo" | "cesta"): Attore => {
      const a = portatrice(i, x, x, { seme, porta, ampiezza: 0, corsa: 0, testaYaw: 0.8 });
      return a;
    };
    return i.taglio.n ? [zara] : [ferma(1620, 4, "cucciolo"), ferma(2110, 6, "cesta"), zara];
  },
  ombre: (i) => (i.taglio.n === 1 ? [] : [ombra(X, Y, 200)]),
};
