// s12 · Il rito aspetta (p.8): tutti corrono, e in mezzo una testuggine che non corre.
import { passoCustode } from "../../../cel/cast/custode/posa";
import { passoLince } from "../../../cel/cast/lince/posa";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { NOTTE, argine, linceFerma, ombra, pausa, pelo, scena, zaraFerma } from "./comune";

const { b } = scena("s12");
const [lenta, aspetta, sifara, dopo] = b;
const VICINI = pausa(lenta, aspetta);
const LEI = pausa(aspetta, sifara);
const XZ = 2860;
const XC = 3420;
/** Va piano da prima che lo si veda, e si ferma quando ha da dire una cosa. */
const cammino = (t: number) => 62 * Math.min(t, VICINI + 0.2);
const xc = (t: number) => XC + 62 * (VICINI + 0.2) - cammino(t);
const PIENA = 0.7;

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "notteTempesta",
  cielo: 9,
  tagli: [{ fino: VICINI, primoPiano: false }, { fino: LEI, fuoco: "terra", primoPiano: false }, { fino: 99, fuoco: "terra", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [3560, 930, 0.8], a: [3380, 940, 0.92], morbida: true }, { da: [3230, 1000, 1.4], a: [3220, 1000, 1.5], morbida: true }, { da: [3130, 985, 1.35], a: [3130, 985, 1.48], morbida: true }]), i.mondo),
  luce: () => NOTTE,
  meteo: () => ({ vento: 0.4, piena: PIENA }),
  attori(i): Attore[] {
    const { t } = i;
    const corre = (x0: number, v: number, seme: number, da: number, porta?: "cucciolo" | "cesta"): Attore => {
      const x = x0 + v * Math.max(0, t - da);
      const s = Math.sign(v) as 1 | -1;
      return { chi: "lince", x, y: argine(x) - 16, posa: { ...linceFerma(i, s, seme, [2.2]), porta, yaw: 1.15 * s, testaYaw: s, corsa: 0.55, passo: passoLince(Math.abs(x - x0) / 0.91, 0.55) + seme } };
    };
    const x = xc(t);
    const fermo = rampa(t, VICINI - 0.2, VICINI + 0.5);
    // prima della parola il collo si allunga, la gola si riempie; tra una frase e l'altra guarda la notte
    const parla = rampa(t, aspetta.da - 0.8, aspetta.da - 0.1);
    const notte = rampa(t, aspetta.a - 0.2, aspetta.a + 0.7) * (1 - rampa(t, sifara.a - 0.2, dopo.da - 0.1));
    const gola = Math.sin(Math.PI * rampa(t, aspetta.da - 0.7, aspetta.da)) + Math.sin(Math.PI * rampa(t, dopo.da - 0.7, dopo.da));
    const custode: Attore = {
      chi: "custode",
      x,
      y: argine(x) + 12,
      posa: { yaw: lerp(-1.25, -0.8, fermo), testaYaw: lerp(lerp(-1.1, -0.75, fermo), 0.1, notte), testaPitch: lerp(0.05, -0.12, notte), collo: lerp(0.35, 0.8, parla), respiro: gola, seduto: 0, passo: passoCustode(cammino(t)) + 0.01, bocca: i.bocca("custode"), chiuso: rampa(t, dopo.a + 0.1, dopo.a + 0.4) * (1 - rampa(t, dopo.a + 0.7, dopo.a + 1)) },
    };
    const Z = zaraFerma(i, 1, [3.1, 6.6, aspetta.a + 0.5, dopo.a + 0.35]);
    const siGira = rampa(t, VICINI - 1.4, VICINI - 0.7);
    const zara: Attore = { chi: "zara", x: XZ, y: argine(XZ) + 12, posa: { ...Z, yaw: lerp(-0.7, 0.75, siGira), testaYaw: lerp(-0.9, 0.85, siGira), testaPitch: 0, orecchie: [-0.12 + Z.orecchie[0], -0.12 + Z.orecchie[1]], sorriso: 0.2 * rampa(t, dopo.a - 0.5, dopo.a + 0.3), pup: 0.54 } };
    const dietro = i.taglio.n ? [] : [corre(2700, 390, 2, 0.4, "cucciolo"), corre(4600, -360, 5, 1.6), corre(2650, 400, 4, 3.6)];
    return [...dietro, zara, custode, ...(i.taglio.n ? [] : [{ chi: "lontra", x: 3700 - 70 * t, y: pelo(PIENA) + 4, posa: { nuota: 1, seme: 2, yaw: -1.05, testaYaw: -0.95 } }])];
  },
  ombre: (i) => [ombra(xc(i.q), argine(xc(i.q)) + 8, 240), ombra(XZ, argine(XZ) + 8, 200)],
};
