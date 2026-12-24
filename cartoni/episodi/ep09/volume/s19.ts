// s19 sul set · Con qualcosa (p.15): Rocco lo dice, e la camera sta ferma. Sodo guarda le corde. Poi, mentre torna nel
// buio, la camera sale: resta il suo posto vuoto accanto alle braci, e lassù si sta fermi fino all'alba.
import { set as diRocco } from "../../../cel/cast/rocco/set";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { FALCATA_BUFALO } from "../../../cel/cast/bufalo";
import { passoDi } from "../../../cel/cast/montanaro/posa";
import { angolo } from "../../../cel/set/camera";
import { gru, linea, soggetto } from "../../../cel/set/mosse";
import { EP09 } from "../copione";
import { rocco, tempi, va, zara } from "../cel/comune";
import { sodo } from "../cel/s14";
import { ROCCO, SODO, ZARA, sodoTesta, sulSet } from "./comune";

const T = tempi(EP09, "s19");
/** Rocco è in piedi, Sodo a terra. */
const DUE = linea(soggetto(diRocco, ROCCO, { corpo: 1.3 }), sodoTesta(1));
const VOLTA = T.su(3, "e tornò") - 0.9;
/** Verso il buio, e verso il terzo carico, quello delle corde. */
const [QUI, VIA, CARICO] = [-1.5, 1.45, Math.atan2(1800 - SODO[0], 600 - SODO[1])];
function attori(i: Istante): Attore[] {
  const { t } = i;
  // la testa va a metà strada, il resto lo fanno gli occhi. Piano: è vecchio, e quella cosa non la chiede. Smette solo quando si alza
  const guarda = rampa(t, T.su(2, "guardò") - 0.3, T.su(2, "guardò") + 1.5) - rampa(t, T.da(3), T.da(3) + 1.2);
  const alza = rampa(t, T.da(3) - 0.3, T.da(3) + 1.9);
  // è pesante: si alza e si volta a piccoli passi, in quattro secondi, dalla parte da cui lo vediamo
  const volta = rampa(t, VOLTA, VOLTA + 2.7);
  const m = va(t, VOLTA + 2.2, 4.8, 1900);
  const giri = 2.2 * volta;
  const yaw = lerp(QUI, VIA, volta);
  const testa = lerp(lerp(-1.45, -1.45 + 0.42 * angolo(CARICO + 1.45), guarda), VIA, rampa(t, VOLTA - 0.2, VOLTA + 2));
  return [
    zara(i, ...ZARA, { yaw: 1.3, testaYaw: 1.35, orecchie: [0.15, 0.15], sorriso: 0.05 }),
    rocco(i, ...ROCCO, { yaw: 1.3, testaYaw: 1.45, testaPitch: 0.02, gx: 0.05, pena: 0.25, sorriso: lerp(-0.05, 0.12, rampa(t, T.da(1), T.a(1))), orecchie: [0.05, 0.05], pup: 0.55 }),
    sodo(i, SODO[0] + m.d, SODO[1], {
      passo: volta > 0 ? passoDi(m.d, FALCATA_BUFALO) + giri * Math.PI : 0, ampiezza: Math.max(m.vivo, 0.45 * Math.sin(Math.PI * volta)),
      accucciato: 1 - alza, yaw, testaYaw: testa, testaPitch: 0.1, collo: lerp(-0.1, -0.35, volta), gx: 0.75 * guarda, gy: 0.1 * guarda, triste: 0.3,
    }),
  ];
}
/** In cima si sta fermi almeno due secondi. */
const [DA, IN_CIMA] = [VOLTA + 0.6, T.durata - 2.2];
const MOSSE = [
  DUE.controcampo("coraggio", 0, { testa: 0.5, stringe: 1, fuori: 62, posto: 0.42, alto: 0.46 }),
  DUE.controcampo("nostalgia", 1, { testa: 0.27, stringe: 1, fuori: 62, posto: 0.36, alto: 0.46, sopra: 40 }),
  gru(DUE.campo("quiete", { tra: 0.36, testa: 0.28, sopra: 110, alto: 0.5, lente: 1750 }), 1000),
];
export const regia: Regia = sulSet(T, {
  mondoDa: 500,
  tagli: [{ fino: T.a(1) + 0.4 }, { fino: T.a(2) + 0.15 }, { fino: 99 }],
  obiettivo: (i) => MOSSE[i.taglio.n].a(i.taglio.n === 2 ? rampa(i.t, DA, IN_CIMA) : 0),
  sfoca: (i) => [4, 2.5, 1][i.taglio.n],
  meteo: () => ({ vento: 0.2, piena: 0.85 }),
  attori,
}, { vita: { bufalo: 0.6 } });
