// s09 · Voleva dare (p.5): una pila di ceste, e giù tutte; una trave, ed è già volata oltre. La camera non le segue.
import { MOLO } from "../../../cel/luoghi/conca_molo";
import { respiro } from "../../../cel/motore/camera";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { clamp, dado, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { SUL_MOLO, alla, capocorda, muto, rocco, zara } from "./comune";

const Y = MOLO.piedi + 10;
const PILA = { x: 2120, y: Y + 14 };
const STACCO = 5.05;
const W = 150;
/** La pila: tre, due, una. */
const CESTE = [[-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]] as const;
const spinta = (i: Istante) => alla(i, "voleva dare") - 0.55;
const lancio = (i: Istante) => alla(i, "Mezzo di me") - 0.1;
/** Un colpo di muso: si carica, dà, e resta a guardare. */
const colpo = (t: number, q: number) => ({ carica: rampa(t, q - 0.7, q - 0.15) * (1 - rampa(t, q - 0.12, q + 0.08)), da: rampa(t, q - 0.12, q + 0.08) * (1 - rampa(t, q + 0.3, q + 1.1)), dopo: rampa(t, q + 0.5, q + 1.2) });
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 0) {
    const k = colpo(t, spinta(i));
    return [
      zara(i, 3420, Y, { yaw: -0.6, testaYaw: -0.7, testaPitch: -0.05, orecchie: [0.3 * k.dopo, 0.3 * k.dopo] }),
      capocorda(i, 1560, Y + 10, { yaw: 0.7, testaYaw: lerp(0.7, 0.3, k.dopo), sorpresa: k.da + 0.6 * k.dopo }),
      rocco(i, 2700, SUL_MOLO, { spinta: 0.9 * k.da, yaw: -1.1, testaYaw: -1.05, collo: 34 * k.carica + 40 * k.da, testaPitch: 0.14 + 0.16 * k.carica - 0.05 * k.da, scossa: 26 * k.carica - 46 * k.da, gy: 0.4, sorriso: lerp(0.45, -0.1, k.dopo), orecchie: [0.6 * k.dopo, 0.6 * k.dopo], pena: 0.6 * k.dopo }),
    ];
  }
  const k = colpo(t, lancio(i));
  return [
    // allunga il collo per prenderla; poi guarda i suoi zoccoli, e non c'è niente
    muto(i, 1900, Y, { seme: 2, yaw: 0.8, testaYaw: lerp(0.8, 0.45, k.dopo), testaPitch: lerp(-0.1, 0.5, k.dopo), gy: 0.8 * k.dopo, sorpresa: k.da + 0.5 * k.dopo, collo: lerp(0.3, -0.2, k.dopo) }),
    rocco(i, 2900, SUL_MOLO, { spinta: 0.7 * k.da, yaw: -1.1, testaYaw: -1, collo: 30 * k.carica, testaPitch: 0.16 + 0.12 * k.carica - 0.3 * k.da, scossa: 20 * k.carica - 40 * k.da, sorriso: lerp(0.3, -0.15, k.dopo), pena: 0.7 * k.dopo, orecchie: [0.7 * k.dopo, 0.7 * k.dopo] }),
  ];
}
function cose(i: Istante): Cosa[] {
  const { t } = i;
  const fondo = i.taglio.n === 0 ? spinta(i) : lancio(i);
  const u = t - fondo;
  if (i.taglio.n > 0) {
    // dal muso di lui passa sopra il capriolo, e fuori
    const via = Math.max(0, u);
    const x = 2560 - 1180 * via;
    return [{ tipo: "travetto", piano: "davanti", dati: { x, y: Y - 470 - 420 * via + 330 * via * via, lunga: 620, gira: -0.08 - 0.5 * via, seme: 3 } }];
  }
  const r = dado(77);
  return CESTE.map(([dx, su], k) => {
    const [v, w, g] = [260 + r() * 330 + su * 150, 60 + r() * 160 + su * 90, 1.5 + r() * 3];
    const da = Math.max(0, u - 0.05 * (2 - su));
    // vola, tocca, rotola ancora un po' e si ferma
    const [x0, y0] = [PILA.x + dx * W, PILA.y - su * W * 0.62];
    const cade = (w + Math.sqrt(w * w + 2 * 1500 * (PILA.y + 8 - y0))) / 1500;
    const terra = clamp((da - cade) / 1.1);
    const rotola = 90 * (1 - (1 - terra) ** 2);
    const x = x0 - v * Math.min(da, cade) - rotola;
    const y = da < cade ? y0 - w * da + 750 * da * da : PILA.y + 8 - 26 * Math.abs(Math.sin(terra * Math.PI * 2)) * (1 - terra);
    const gira = -(g * Math.min(da, cade) + rotola / 60);
    // gira attorno al suo mezzo, non al fondo
    const m = W * 0.27;
    return { tipo: "cestino", piano: "davanti", dati: { x: x - m * Math.sin(gira), y: y - m + m * Math.cos(gira), w: W, gira, piena: "niente", seme: 90 + k } };
  });
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo",
    fondale: "giorno",
    cielo: 7,
    mondoDa: 290,
    peso: true,
    terreno: true,
    tagli: [{ fino: STACCO, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(i.taglio.n === 0 ? { x: 2420, y: 930, z: 0.78 } : { x: 2320, y: 900, z: 0.8 }, i.mondo),
    luce: (i) => luceFilm("ep05", "s09", i.t / i.durata),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "rocco", gesto: "imbarazzo", su: "Un quarto di me", dopo: 0.2 }] },
));
