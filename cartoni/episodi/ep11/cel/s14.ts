// s14 · Già contati (p.12): fuori fuoco il litigio; a fuoco lo stilo che scende. Due tratti piani, due tratti piani. Il mulo non alza la testa.
import { fondaleFilm } from "../../../film/colori";
import { TERRA } from "../../../cel/luoghi/anguicorte_varco";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { bissa, davanti, limone, mastino, mercante, mulo, rocco, zara } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s14");
const SCENDE = T.quando("lo stilo del mulo") - 0.2;
const PRIMO = T.quando("scese") - 0.1;
const LUI = T.quando("Già contati") - 0.4;
const LORO = T.quando("Lo sapeva") + 0.35;
/** I due fagotti del Mercante, coi segni: da sommare alla sua x e alla sua y (yaw −1,1). */
export const FAGOTTI = [{ dx: 30, dy: -445 }, { dx: 180, dy: -462 }] as const;
const M = 2560;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 0) return [
    mastino(i, 3230, 1240, { seme: 2, yaw: 1.1, testaYaw: 1.2, rabbia: 0.4 }), mastino(i, 3560, 1250, { seme: 1, yaw: -1.1, testaYaw: -1.1, rabbia: 0.4 }),
    bissa(i, 3390, 1262, { yaw: 1, testaPitch: -0.3, alzata: 1, rabbia: 0.7 }, { scala: 1.3 }),
    mulo(i, 1560, 1310, { yaw: 1.1, testaYaw: 1.05, testaPitch: lerp(0.25, 0.32, rampa(t, SCENDE, PRIMO)), gy: 0.3 }),
    mercante(i, M, TERRA, { yaw: -1.1, testaYaw: 0.9, testaPitch: -0.1 }),
  ];
  if (n === 1) return [mercante(i, M, TERRA, { yaw: -1.1 })];
  if (n === 2) return [mulo(i, 1560, 1310, { yaw: 0.6, testaYaw: 0.45, testaPitch: 0.34, gy: 0.65, triste: 0.6, orecchie: [0.15, 0.15] })];
  return [
    rocco(i, 3560, TERRA + 20, { yaw: -0.95, testaYaw: -0.8, testaPitch: 0.1, gx: -0.4, pup: 0.6, pena: 0.6, sorriso: 0, orecchie: [0.05, 0.05] }),
    zara(i, 3010, TERRA + 60, { yaw: -0.5, testaYaw: lerp(-0.7, 0.75, rampa(t, LORO + 0.6, LORO + 1.2)), testaPitch: -0.12, gy: -0.3, orecchie: [0, 0], sorriso: 0.12 }),
  ];
}
function cose(i: Istante): Cosa[] {
  const { t } = i;
  if (i.taglio.n !== 1) return [];
  const [a, b] = [rampa(t, PRIMO + 0.1, PRIMO + 1), rampa(t, PRIMO + 1.45, PRIMO + 2.35)];
  const segno = (k: 0 | 1, fatto: number) => davanti("firme", { x: M + FAGOTTI[k].dx, y: TERRA + FAGOTTI[k].dy, scala: 0.62, che: "piani", fatto });
  // la punta segue il tratto: due righe, da sinistra a destra; poi passa all'altro
  const riga = (u: number) => ({ dx: lerp(-38, 38, (u * 2) % 1.0001), dy: u < 0.5 ? -11 : 11 });
  const v = rampa(t, PRIMO + 1.05, PRIMO + 1.4);
  const p = v <= 0 ? riga(a) : riga(b);
  const x = lerp(M + FAGOTTI[0].dx, M + FAGOTTI[1].dx, v) + p.dx;
  const via = rampa(t, PRIMO + 2.4, PRIMO + 2.9);
  return [segno(0, a), segno(1, b), davanti("stilo", { x: x - 60 * via, y: lerp(TERRA + FAGOTTI[0].dy, TERRA + FAGOTTI[1].dy, v) + p.dy - 26 * Math.sin(Math.PI * v) + 70 * via - 60 * (1 - rampa(t, PRIMO - 0.3, PRIMO + 0.1)), angolo: -0.6, scala: 0.8 })];
}
const STRETTO = PRIMO - 0.35;
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_varco",
    fondale: fondaleFilm("ep11", "s14"),
    cielo: 3,
    mondoDa: 612,
    peso: true,
    terreno: true,
    tagli: [
      { fino: STRETTO, fuoco: "figure", primoPiano: false },
      { fino: LUI, fuoco: "figure", primoPiano: false },
      { fino: LORO, fuoco: "figure", primoPiano: false },
      { fino: 99, fuoco: "figure", primoPiano: false },
    ],
    camera: (i) => respiro(perTaglio(i, [
      { da: [2470, 880, 0.69], a: [2430, 870, 0.74], morbida: true },
      { da: [M + 95, TERRA - 480, 2.7], a: [M + 95, TERRA - 474, 2.95], morbida: true },
      { da: [1700, 860, 1.7], a: [1700, 850, 1.85], morbida: true },
      { da: [3190, 890, 1.0], a: [3190, 890, 1.05], morbida: true },
    ]), i.mondo),
    luce: (i) => limone("s14", i.t / i.durata),
    meteo: () => ({ vento: 0.12, piena: 0.62 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "zara", gesto: "sollievo", su: "Lo fece", dopo: 0.8, forza: 0.35 }], vita: { mulo: 0.4 } },
));
