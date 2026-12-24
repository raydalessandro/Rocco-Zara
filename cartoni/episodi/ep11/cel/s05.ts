// s05 · Firma quello che porta (p.5): un becco, tre punte, una spira, alla stessa grandezza. Poi due tratti piani, e dietro, uguale, il basto.
import { fondaleFilm } from "../../../film/colori";
import { TERRA } from "../../../cel/luoghi/anguicorte_varco";
import { TERRA as AL_MERCATO } from "../../../cel/luoghi/anguicorte_mercato_grande";
import { testaDi } from "../../../cel/inquadrature/teste";
import { quadro } from "../../../cel/inquadrature";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { bue, davanti, limone, mulo, rocco } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s05");
const PRIMO = T.quando("un becco") - 1.7;
const ALTRO = T.quando("tre punte") - 0.85;
const TERZO = T.quando("una spira") - 0.15;
const SUO = T.quando("Il segno del mulo") - 0.35;
const BASTO = T.quando("un basto, visto") - 0.4;
const TACCA = T.quando("Tacca") - 0.3;
const LUI = T.quando("Firma quello") - 0.4;
/** Dove sta il sacco sul mulo che lo porta: da sommare alla sua x e alla sua y (yaw −1,1). */
export const SACCO = { dx: 52, dy: -303 } as const;
const X = 1500;
const SEGNI = ["becco", "punte", "spira", "piani"] as const;
const INIZIO = [PRIMO, ALTRO, TERZO, SUO] as const;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 0) return [mulo(i, 1660, 1300, { yaw: 1.05, testaYaw: 0.9, testaPitch: 0.4, gy: 0.6 }), ...[2700, 3420, 4140].map((x, k) => mulo(i, x, TERRA + 20, { seme: 2 + k, basto: 3, yaw: -1.1, testaYaw: -1.05, testaPitch: 0.2 }))];
  if (n >= 1 && n <= 4) return [mulo(i, X, 1330, { seme: 1 + n, basto: 3, yaw: -1.1, testaYaw: -1.05 })];
  if (n === 5) return [mulo(i, X, 1330, { yaw: -1.1, testaYaw: -1.05, testaPitch: 0.1 })];
  if (n === 6) {
    // conta giusto: gli occhi vanno e tornano, il muso scende a segnare
    const conta = 0.5 + 0.5 * Math.sin((t - TACCA) * 2.1);
    return [mulo(i, 1660, 1300, { yaw: 1.05, testaYaw: lerp(0.75, 1.05, conta), testaPitch: lerp(0.5, 0.18, conta), gy: lerp(0.7, 0, conta) }), bue(i, 2960, TERRA + 20, { seme: 1, yaw: -1.15, testaYaw: -1.1, testaPitch: 0.25 })];
  }
  const capisce = rampa(t, T.quando("pensò Rocco") - 0.2, T.quando("pensò Rocco") + 0.8);
  return [rocco(i, 2600, AL_MERCATO, { yaw: -0.75, testaYaw: -0.6, testaPitch: lerp(0.2, 0.06, capisce), gx: -0.45, gy: lerp(0.35, 0, capisce), pup: lerp(0.5, 0.6, capisce), sorriso: 0.2 * capisce, pena: 0.25 })];
}
function cose(i: Istante): Cosa[] {
  const n = i.taglio.n;
  if (n < 1 || n > 4) return [];
  const da = INIZIO[n - 1];
  return [davanti("firme", { x: X + SACCO.dx - 46, y: 1330 + SACCO.dy - 2, scala: 0.5, che: SEGNI[n - 1], fatto: rampa(i.t, da + 0.15, da + (n === 4 ? 1.6 : 0.75)) })];
}
const VICINO = [X + SACCO.dx - 20, 1330 + SACCO.dy, 3.6] as const;
const Q = quadro("meraviglia", [testaDi("rocco", 2600, AL_MERCATO)], { verso: -1, testa: 0.42, stringe: 1.08 });
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_varco",
    fondale: fondaleFilm("ep11", "s05"),
    cielo: 3,
    mondoDa: 475,
    peso: true,
    terreno: true,
    tagli: [
      { fino: PRIMO, primoPiano: false },
      { fino: ALTRO, fuoco: "figure", primoPiano: false },
      { fino: TERZO, fuoco: "figure", primoPiano: false },
      { fino: SUO, fuoco: "figure", primoPiano: false },
      { fino: BASTO, fuoco: "figure", primoPiano: false },
      // il segno si scioglie nel basto: stessa forma, stesso posto
      { fino: TACCA, fuoco: "figure", primoPiano: false, sfuma: 0.9 },
      { fino: LUI, primoPiano: false },
      { fino: 99, fuoco: "figure", primoPiano: false, luogo: "anguicorte_mercato_grande" },
    ],
    camera: (i) => respiro(perTaglio(i, [
      { da: [2620, 900, 0.7], a: [2620, 900, 0.72], morbida: true },
      { da: VICINO, a: VICINO }, { da: VICINO, a: VICINO }, { da: VICINO, a: VICINO }, { da: VICINO, a: VICINO },
      { da: [X + 38, 1330 - 400, 2.6], a: [X + 10, 1330 - 430, 1.9], morbida: true },
      { da: [2200, 940, 1.0], a: [2160, 930, 1.08], morbida: true },
      Q,
    ]), i.mondo),
    luce: (i) => limone("s05", i.t / i.durata),
    meteo: () => ({ vento: 0.12, piena: 0.25 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "rocco", gesto: "capisce", su: "quello che porta", dopo: 0.2 }], vita: { mulo: 0.6 } },
));
