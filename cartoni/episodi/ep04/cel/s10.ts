// s10 · Serve una diga (p.7): le lontre guardano il varco. Rocco guarda il varco. Poi si guarda i fianchi.
import { camTra, perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { type Attore, NOTTE, argine, ombra, pausa, pelo, quando, roccoFermo, scena } from "./comune";

const { b } = scena("s10");
const [serve, no, rocco] = b;
const LUI = pausa(no, rocco);
const SE = quando(rocco, "Poi");
const PIENA = 0.68;
const XR = 3210;

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "notteTempesta",
  cielo: 9,
  tagli: [{ fino: LUI, primoPiano: false }, { fino: SE - 0.15, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      i.taglio.n === 1
        ? camTra([2560, 900, 0.7], [2500, 910, 0.72], i.taglio.u, true)
        : perTaglio(i, [{ da: [2560, 1010, 1.0], a: [2600, 1020, 1.14], morbida: true }, { da: [0, 0, 1], a: [0, 0, 1] }, { da: [3080, 850, 0.8], a: [3090, 830, 0.88], morbida: true }]),
      i.mondo,
    ),
  luce: () => NOTTE,
  meteo: () => ({ vento: 0.45, piena: PIENA }),
  attori(i): Attore[] {
    const { t } = i;
    // parla la prima, risponde la seconda
    const parla = i.bocca("gente");
    const prima = t < pausa(serve, no);
    const giu = rampa(t, no.da + 0.1, no.da + 0.9);
    const lontre: Attore[] = [
      { chi: "lontra", x: 2610, y: argine(2610) + 6, posa: { seme: 1, yaw: -0.7, testaYaw: lerp(-0.95, 0.3, rampa(t, serve.a, serve.a + 0.5) * (1 - giu)), testaPitch: 0.1, bocca: prima ? parla : 0, chiuso: batti(t, [serve.a + 0.3, 7.5]) } },
      { chi: "lontra", x: 2800, y: argine(2800) + 14, posa: { seme: 4, yaw: -0.55, testaYaw: lerp(-0.9, -0.5, giu), testaPitch: 0.24 * giu, bocca: prima ? 0 : parla, orecchie: [0.3 * giu, 0.3 * giu], chiuso: batti(t, [no.a + 0.2]) } },
    ];
    if (i.taglio.n === 0) return [...lontre, { chi: "lontra", x: 2500, y: pelo(PIENA) + 4, posa: { nuota: 1, seme: 2, yaw: -0.6, testaYaw: -0.9 } }];
    // il varco; poi un fianco, l'altro; poi di nuovo il varco
    const suo = quando(rocco, "se stesso");
    const uno = rampa(t, suo - 0.5, suo + 0.2);
    const altro = rampa(t, suo + 1.1, suo + 1.8);
    const torna = rampa(t, rocco.a - 0.6, rocco.a + 0.2);
    const R = roccoFermo(i, -1, [suo + 0.65, rocco.a - 0.9]);
    const testa = lerp(lerp(lerp(-0.95, 0.7, uno), -0.15, altro), -0.95, torna);
    return [
      ...lontre,
      { chi: "rocco", x: XR, y: argine(XR) + 4, posa: { ...R, testaYaw: testa, testaPitch: 0.16 + 0.12 * uno - 0.1 * torna, gx: lerp(lerp(-0.5, 0.6, uno), -0.5, Math.max(altro, torna)), gy: 0.35 * uno * (1 - torna), pena: 0.4 - 0.3 * torna } },
    ];
  },
  ombre: (i) => [ombra(2610, argine(2610), 90), ombra(2800, argine(2800) + 8, 90), ...(i.taglio.n ? [ombra(XR, argine(XR) + 4, 420)] : [])],
};
