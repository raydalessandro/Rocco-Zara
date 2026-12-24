// s07 · Storto (p.7): gli occhi del Mastino salgono lungo Rocco e si fermano sul corno. Una parola. Rocco resta al centro.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { MX, RX, Y, lui, rocco } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s07");
const ROCCO = T.fine("Storto") + 0.15;
const GIU = T.quando("Come si sputa") + 0.9;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 1) return [rocco(i, RX, Y, { yaw: 1.05, testaYaw: 0.5, testaPitch: 0.1, pianta: 0.6, gx: lerp(0.5, 0.1, rampa(t, ROCCO + 0.5, ROCCO + 1)), gy: 0.25, pena: 0.6, sorriso: -0.15, orecchie: [0.35, 0.35] })];
  const su = rampa(t, 0, 0.6);
  return [lui(i, MX, Y, { testaYaw: -0.8, testaPitch: n === 0 ? lerp(0.2, -0.04, su) : lerp(0, 0.2, rampa(t, GIU, GIU + 1)), gy: n === 0 ? lerp(0.6, -0.3, su) : 0, carica: n === 2 ? 0.7 * rampa(t, GIU + 0.1, GIU + 1.3) : 0, rabbia: 0.2 })];
}
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s07"),
    cielo: 2,
    mondoDa: 955,
    peso: true,
    terreno: true,
    tagli: [{ fino: ROCCO, fuoco: "figure", primoPiano: false }, { fino: GIU, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [MX - 230, 790, 1.75], a: [MX - 230, 790, 1.8], morbida: true },
      { da: [RX + 180, 750, 1.75], a: [RX + 180, 750, 1.8], morbida: true },
      { da: [MX - 100, 930, 1.05], a: [MX - 100, 930, 1.05] },
    ]), i.mondo),
    luce: (i) => luceFilm("ep12", "s07", i.t / i.durata),
    meteo: () => ({ vento: 0.12 }),
    attori,
  },
  {},
);
