// s01 · Un brusio dritto (p.1): nebbia, e niente da vedere: si ascolta. Poi le mura, una riga dritta.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { FALCATA_BUE } from "../../../cel/cast/bue";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { EP10 } from "../copione";
import { alPasso, bestia, gira, marcia, rocco, sempre, tempi, va, zara, zoccoli } from "./comune";

const T = tempi(EP10, "s01");
const V = 150;
const FERMI = T.su(2, "un suono") - 0.6;
function attori(i: Istante): Attore[] {
  const { t } = i;
  // solo zampe che passano, sulla pietra tagliata
  if (i.taglio.n === 0)
    return [0, 1, 2, 3, 4].map((k) => {
      const chi = k % 2 ? "bue" : "bufalo";
      return bestia(i, chi, -1300 + k * 640 + V * t, 1345 + 40 * (k % 2), { ...zoccoli(sempre(t + k * 0.4, V), 1.3, k % 2 ? FALCATA_BUE : FALCATA_BUFALO), seme: 3 + k, collo: -0.4 });
    });
  const s = 0.6;
  if (i.taglio.n === 1) {
    const [m, z] = [marcia(t, T.durata, 0, 0), sempre(t, 160 * s)];
    const x = 2300 + 160 * s * (t - T.a(0));
    return [rocco(i, x + 300, 1390, { ...m.posa, testaPitch: 0.2 }, { scala: s }), zara(i, x - 20, 1400, alPasso({ d: z.d / s, vivo: 1 }, 1.25), { scala: s })];
  }
  // fermi: le orecchie girano da sole verso quel suono, più giù
  const sente = rampa(t, FERMI + 0.6, FERMI + 1.4);
  const casa = rampa(t, T.da(3) - 0.2, T.da(3) + 1);
  const z = va(t, FERMI - 3, 2.4, 260);
  return [
    rocco(i, 3000, 1400, { yaw: 0.95, testaYaw: 0.8, testaPitch: 0.06 + 0.2 * sente, gx: 0.2, gy: 0.5 * sente, orecchie: [0.35 * sente, 0.1], pena: 0.3 + 0.35 * casa, sorriso: -0.05 - 0.1 * casa, pup: 0.5 }),
    zara(i, 2260 + z.d, 1420, { ...(z.vivo > 0 ? alPasso(z, 1.2) : { inPiedi: 1, ampiezza: 0, yaw: 1.2, testaYaw: 1 }), testaPitch: -0.08, orecchie: [0.3, 0.3], pup: 0.65 }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte",
  mondoDa: 10,
  tagli: [{ fino: T.a(0) + 0.1, primoPiano: false }, { fino: FERMI, sfuma: 1.4 }, { fino: 99, sfuma: 1.2, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [900, 1330, 1.5], a: [1120, 1250, 1.2], morbida: true },
    { da: [2550, 1000, 0.72], a: [2900, 860, 0.62], morbida: true },
    { da: [3020, 880, 0.92], a: [3050, 850, 1.05], morbida: true },
  ]), i.mondo),
  // la nebbia si apre mentre lo si ascolta, e la riga entra dritta
  meteo: (i) => ({ vento: 0.2, nebbia: 1 - 0.7 * rampa(i.t, T.su(1, "Zoccoli"), T.a(1) + 1.2) }),
  velo: (i) => ({ colore: "#3a3942", forza: i.taglio.n === 0 ? 0.42 * (1 - rampa(i.t, 5, 6.5)) : 0 }),
  attori,
});
