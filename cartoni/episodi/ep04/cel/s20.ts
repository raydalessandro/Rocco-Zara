// s20 · Tu lo porti meglio (p.15): le due, muso a muso, vicinissime.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { gira, type Attore, MASSI, linceFerma, pausa, quando, scena, zaraFerma } from "./comune";

const { b } = scena("s20");
const [peso, tu] = b;
const LEI = pausa(peso, tu);
const P = MASSI[0];
const XC = P.x + 128;
const XZ = P.x - 430;
const VAI = quando(tu, "Vai");

export const regia = gira("s20", {
  luogo: "rivalba",
  cielo: 5,
  tagli: [{ fino: LEI, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [1500, 905, 1.42], a: [1500, 900, 1.5] }, { da: [1450, 890, 1.5], a: [1460, 890, 1.62] }]), i.mondo),
  meteo: () => ({ vento: 0.08, piena: 0.98 }),
  attori(i): Attore[] {
    const { t } = i;
    const cenno = rampa(t, VAI - 0.1, VAI + 0.2) * (1 - rampa(t, VAI + 0.4, VAI + 0.9));
    const capito = rampa(t, tu.a - 0.2, tu.a + 0.5);
    return [
      { chi: "cervara", x: XC, y: P.y - 6, posa: { ...linceFerma(i, -1, 0), yaw: -0.75, testaYaw: -0.85, testaPitch: 0.1 + 0.14 * cenno, bocca: i.bocca("cervara"), bagnato: 0.25, sorriso: 0.25 * rampa(t, tu.da, tu.a), chiuso: batti(t, [peso.a + 0.4, tu.a + 0.5]) } },
      { chi: "zara", x: XZ, y: P.y + 8, posa: { ...zaraFerma(i, 1, [1.1]), testaYaw: 0.75, testaPitch: lerp(-0.1, 0.02, capito), orecchie: [-0.15, -0.15], pup: lerp(0.6, 0.48, capito), sorpresa: 0.3 * rampa(t, peso.da + 0.4, peso.a) * (1 - capito), sorriso: 0.2 * capito } },
    ];
  },
}, { gesti: [{ chi: "cervara", gesto: "tenerezza", su: "Tu lo porti" }, { chi: "zara", gesto: "capisce", su: "Vai", dopo: 0.4 }] });
