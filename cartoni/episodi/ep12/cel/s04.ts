// s04 · Nessuno passa (p.4): il Mastino scende dal taglio, senza fretta. Dieci passi di neve vuota. «Passo. A viso aperto.»
import { testaDi } from "../../../cel/inquadrature/teste";
import { quadro } from "../../../cel/inquadrature";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { MX, Y, cammino, lui, rocco } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s04");
const DUE = T.quando("Fermatevi") - 0.45;
const SOLO = T.quando("A viso aperto, se ne") - 0.4;
const ROCCO = T.quando("Passo") - 0.7;
const R = 2620;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  const m = cammino("mastino", t, -1.5, DUE + 1.1, -720);
  const parla = rampa(t, SOLO, SOLO + 0.6);
  const cane = lui(i, MX + 720 + m.dx, Y, { ...m.posa, yaw: -1.05, testaYaw: lerp(-0.85, -0.95, parla), testaPitch: n === 2 ? 0.08 : 0 });
  const capo = rampa(t, ROCCO + 0.1, ROCCO + 0.8);
  const io = rocco(i, R, Y + 60, { yaw: lerp(1.05, 0.9, capo), testaYaw: lerp(0.95, 0.72, capo), testaPitch: lerp(0.1, 0.02, capo), gx: 0.3, pena: 0.15, sorriso: 0, orecchie: [0.05, 0.05] });
  if (n === 0 || n === 2) return [cane];
  return n === 1 ? [cane, io] : [io];
}
const Q = quadro("coraggio", [testaDi("rocco", R, Y + 60, { dx: 400 })], { stringe: 1.14, testa: 0.42 });
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s04"),
    cielo: 2,
    mondoDa: 870,
    peso: true,
    terreno: true,
    tagli: [{ fino: DUE, primoPiano: false }, { fino: SOLO, primoPiano: false }, { fino: ROCCO, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [4900, 960, 1.02], a: [4720, 960, 1.05], morbida: true },
      { da: [3640, 930, 0.68], a: [3640, 930, 0.68] },
      { da: [MX - 150, 850, 1.4], a: [MX - 150, 846, 1.46], morbida: true },
      Q,
    ]), i.mondo),
    luce: (i) => luceFilm("ep12", "s04", i.t / i.durata),
    meteo: () => ({ vento: 0.25 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "fierezza", su: "Passo", dopo: 0.1, forza: 0.6 }] },
);
