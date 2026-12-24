// s06 · Tre cariche (p.6): l'uso, detto a voce bassa. Il peso, il fiato, la fronte: tre sguardi fermi. E il corno che resta fuori dalla fila.
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { MX, RX, Y, davanti, lui, rocco } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s06");
const USO = T.quando("È l'uso") - 0.35;
const CHI = T.quando("Chi resta") - 0.4;
const CORNO = T.quando("E il corno") - 0.3;
const PESO = T.quando("Rocco mise") - 0.4;
const FIATO = T.quando("Il fiato") - 0.25;
const FRONTE = T.quando("La fronte") - 0.25;
const FUORI = T.quando("Il corno lo lasciò") - 0.2;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  const pianta = rampa(t, PESO + 0.7, PESO + 1.5);
  // il corno esce dalla linea, piano
  const via = rampa(t, FUORI + 0.3, FUORI + 2.4);
  const io = rocco(i, RX, Y, { yaw: 1.15, testaYaw: lerp(1.02, 0.42, via), testaPitch: lerp(0.08, 0.16, pianta), pianta, collo: 14 * pianta, gx: lerp(0.2, 0.7, via), pena: 0.2, sorriso: -0.05, orecchie: [0.15, 0.15], resp: 1.2 * Math.sin(t * 1.7) });
  const cane = lui(i, MX, Y, { testaYaw: n === 1 ? -0.8 : -1, testaPitch: 0.03 });
  if (n === 0 || n === 2) return [io, cane];
  return n === 1 ? [cane] : [io];
}
function cose(i: Istante): Cosa[] {
  const { t } = i;
  const n = i.taglio.n;
  const f = (x: number, y: number, verso: 1 | -1, da: number, grande = 1) => davanti("fiato", { x, y, u: (((t - da) % 3.4) + 3.4) % 3.4 / 2.2, verso, grande });
  if (n === 0 || n === 2) return [f(MX - 475, Y - 465, -1, 0.4), f(RX + 540, Y - 430, 1, 2)];
  if (n === 5) return [f(RX + 540, Y - 430, 1, FIATO + 0.15)];
  return [];
}
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s06"),
    cielo: 2,
    mondoDa: 918,
    peso: true,
    terreno: true,
    tagli: [
      { fino: USO, primoPiano: false },
      { fino: CHI, fuoco: "figure", primoPiano: false },
      { fino: CORNO, primoPiano: false },
      { fino: PESO, fuoco: "figure", primoPiano: false },
      { fino: FIATO, primoPiano: false },
      { fino: FRONTE, fuoco: "figure", primoPiano: false },
      { fino: FUORI, fuoco: "figure", primoPiano: false },
      { fino: 99, fuoco: "figure", primoPiano: false },
    ],
    camera: (i) => respiro(perTaglio(i, [
      { da: [4015, 930, 0.7], a: [4015, 930, 0.7] },
      { da: [MX - 170, 860, 1.3], a: [MX - 170, 850, 1.42], morbida: true },
      { da: [4015, 920, 0.74], a: [4015, 915, 0.78], morbida: true },
      { da: [RX + 260, 800, 1.45], a: [RX + 260, 795, 1.52], morbida: true },
      { da: [RX + 30, 1190, 1.5], a: [RX + 30, 1190, 1.5] },
      { da: [RX + 400, 830, 1.9], a: [RX + 400, 830, 1.9] },
      { da: [RX + 230, 710, 2.3], a: [RX + 230, 710, 2.3] },
      { da: [RX + 260, 790, 1.5], a: [RX + 260, 790, 1.5] },
    ]), i.mondo),
    luce: (i) => luceFilm("ep12", "s06", i.t / i.durata),
    meteo: () => ({ vento: 0.12 }),
    attori,
    cose,
  },
  {},
);
