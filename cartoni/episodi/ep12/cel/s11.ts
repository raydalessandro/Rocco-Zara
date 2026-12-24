// s11 · Ne mancava una (p.11): due nuvolette di fiato, a tempo. In alto le ali ferme: guarda anche lui. Zara non respira.
import { testaDi } from "../../../cel/inquadrature/teste";
import { quadro } from "../../../cel/inquadrature";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { ASPETTA, FUORI, MX, RX, Y, artiglio, cammino, gira, davanti, lui, rocco, sole, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s11");
const FIATI = T.quando("Tre cariche") - 1.7;
const ALTO = T.quando("Ne mancava") - 0.2;
const LEI = T.quando("ed era quella") + 0.4;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 2) return [artiglio(i, 3900, 560 + 5 * Math.sin(t * 1.4), { busto: 1, ali: 1, raccolte: 1, colpo: 0.18 + 0.05 * Math.sin(t * 2), yaw: -0.5, testaYaw: -0.3, testaPitch: 0.5, ventaglio: 0.8 }, { appoggia: false, scala: 1.5 })];
  if (n === 3) return [zara(i, FUORI.x, FUORI.y, { yaw: 0.75, testaYaw: 0.7, testaPitch: -0.08, resp: 0, orecchie: [0.05, 0.05], sorriso: -0.25, pup: 0.62, coda: 0 })];
  const m = cammino("mastino", t, -1, FIATI - 0.5, 420);
  const volta = rampa(t, FIATI - 1.6, FIATI - 0.1);
  const cane = n === 0 ? lui(i, MX - 400 + m.dx, Y, { yaw: lerp(1.1, -0.9, volta), testaYaw: lerp(1, -1, volta), testaPitch: 0.06, ...gira(t, FIATI - 1.6, FIATI - 0.1, m.posa) }) : lui(i, MX, Y, { resp: 1.4 * Math.sin(t * 2.4) });
  return [cane, rocco(i, RX - 60, Y, { ...ASPETTA, testaYaw: 0.75, testaPitch: 0.18, resp: 1.4 * Math.sin(t * 2.4) })];
}
function cose(i: Istante): Cosa[] {
  if (i.taglio.n !== 1) return [];
  // lo stesso respiro
  const u = ((i.t - FIATI - 0.15) % 2.6) / 2.2;
  return [davanti("fiato", { x: RX + 450, y: Y - 420, u, verso: 1 }), davanti("fiato", { x: MX - 475, y: Y - 465, u, verso: -1 })];
}
const Q = quadro("paura", [testaDi("zara", FUORI.x, FUORI.y)], { testa: 0.27 });
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s11"),
    cielo: 4,
    mondoDa: 1030,
    peso: true,
    terreno: true,
    tagli: [{ fino: FIATI, primoPiano: false }, { fino: ALTO, primoPiano: false }, { fino: LEI, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [4000, 940, 0.68], a: [4000, 940, 0.68] },
      { da: [4010, 850, 1.05], a: [4010, 850, 1.05] },
      { da: [3900, 640, 1.0], a: [3900, 640, 1.0] },
      Q,
    ]), i.mondo),
    luce: (i) => sole("s11", i, 2.4),
    meteo: () => ({ vento: 0.05 }),
    attori,
    cose,
  },
  {},
);
