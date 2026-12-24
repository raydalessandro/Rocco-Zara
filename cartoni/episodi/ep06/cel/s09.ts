// s09 · Penso dopo (p.5): Fagotto attraversa il quadro avanti e indietro e raccoglie tutto, anche cose non sue. Rocco sta fermo da un
// lato: vanno solo gli occhi.
import { FALCATA_FAGOTTO, conta } from "../../../cel/cast/fagotto";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, detta, fagotto, gente, luceDi, rocco, sacco } from "./comune";

const Y = 1390;
const R = { x: 2960, y: 1400 };
const FERMO = 2180;
const PASSO = 1 / 24;
/** Avanti e indietro tra la roba sparsa e la slitta; dopo `fine` si ferma in mezzo. */
function corre(t: number, fine: number): { x: number; verso: number; strada: number; vivo: number } {
  let [x, verso, strada, gira] = [1700, 1, 0, 1];
  for (let q = 0; q < Math.min(t, fine + 2); q += PASSO) {
    const ferma = q > fine;
    if (ferma) verso = Math.sign(FERMO - x) || 1;
    else if (x > 2420) verso = -1;
    else if (x < 1560) verso = 1;
    gira = clamp(gira + verso * PASSO * 7, -1, 1);
    const v = ferma ? Math.min(520, Math.abs(FERMO - x) * 5) : 560;
    x += v * gira * PASSO;
    strada += Math.abs(v * gira) * PASSO;
  }
  return { x, verso: gira, strada, vivo: t < fine ? 1 : clamp(Math.abs(FERMO - x) / 40) };
}
const fine = (i: Istante) => detta(i, "Penso dopo").da - 0.9;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const c = corre(t, fine(i));
  const sta = rampa(t, fine(i) + 0.9, fine(i) + 1.4);
  const nome = detta(i, "Aiutante");
  const pres = rampa(t, nome.da - 0.2, nome.da + 0.3);
  return [
    ...gente(i, [[1300, 1, 3], [2430, -1, 1, "riccio"]]),
    fagotto(i, c.x, Y, { ritta: lerp(0.15, 1, sta), yaw: lerp(1.2 * c.verso, 0.6, sta), testaYaw: lerp(1.05 * c.verso, 0.75, sta), passo: (c.strada / FALCATA_FAGOTTO) * Math.PI * 2, ampiezza: 1 - sta, coda: 0.6 + 0.4 * pres, ciuffo: 0.4 + 0.5 * pres, testaPitch: -0.22 * sta, sorriso: 0.7 * pres, ...(sta > 0.5 ? { mani: pres > 0.1 ? [[-34, -92 - 22 * pres, 40], [12, -76, 50]] : conta(t).mani, opera: sta } : {}) }),
    // nel primo piano degli altri Rocco sta fuori dal quadro: un pezzo di muso senza occhi al bordo distrae
    rocco(i, R.x + (i.taglio.n % 2 ? 460 : 0), R.y, { testaPitch: 0.26, testaYaw: -0.82, gx: clamp((c.x - 2050) / 420, -1, 1), gy: 0.45, sorriso: 0.2, pup: 0.56, orecchie: [0.05 * c.verso, -0.05 * c.verso] }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s09"),
    cielo: 2,
    mondoDa: 180,
    peso: true,
    terreno: true,
    tagli: [{ fino: 6.6, primoPiano: false }, { fino: 8.7, primoPiano: false }, { fino: 10.5, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2210, 950, 0.88], a: [2210, 950, 0.88] }, { da: [FERMO + 30, 1230, 2], a: [FERMO + 30, 1230, 2.05] }, { da: [2660, 860, 1.12], a: [2660, 860, 1.12] }, { da: [FERMO + 40, 1220, 2.1], a: [FERMO + 40, 1215, 2.3], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose: (i): Cosa[] => {
      const n = clamp(i.t / fine(i));
      const terra = [[1640, 1400], [1980, 1350], [2290, 1440], [2400, 1370], [1840, 1450]].slice(Math.floor(n * 5.99));
      return [{ tipo: "slitta", piano: "dietro", dati: { x: 1560, y: 1340, scala: 0.8, carico: 0.15 + 0.85 * n } }, ...terra.map(([x, y]) => sacco(x, y, { gira: 0 }, y < Y ? "dietro" : "davanti"))];
    },
  },
  { gesti: [{ chi: "rocco", gesto: "dubbio", su: "Come ti", dopo: 0 }] },
));
