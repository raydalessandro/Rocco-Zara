// s12 · Da lavoro (p.9): l'occhio di Artiglio che passa di carico in carico; e il silenzio dopo «Corde».
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { PALO } from "../../../cel/luoghi/gran_guado";
import { EP09 } from "../copione";
import { bestia, gira, rocco, tempi, uccello, zara } from "./comune";

const T = tempi(EP09, "s12");
const SENTE = T.su(0, "Corde") + 0.55;
const Y = 1400;
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 1) return [];
  const falco = i.taglio.n === 0 || i.taglio.n === 4;
  // tre voci dell'elenco, tre carichi: lo sguardo salta e si ferma
  const conta = rampa(t, T.su(0, "Pelli") - 0.3, T.su(0, "Pelli")) + rampa(t, T.su(0, "Corde") - 0.35, T.su(0, "Corde") - 0.1);
  const segna = rampa(t, T.da(4) - 0.2, T.da(4) + 0.2) - rampa(t, T.a(4), T.a(4) + 0.5);
  const calma = rampa(t, T.a(4) + 0.2, T.a(4) + 1);
  const lui = uccello(i, "artiglio", PALO.x, PALO.cima + 6, { yaw: 0.75, testaYaw: lerp(0.3, 1.05, conta / 2), testaPitch: 0.3 + 0.12 * segna, testaRoll: 0.12 * (conta - 1), gx: 0.2, gy: 0.35, pup: lerp(0.5, 0.34, rampa(t, SENTE - 0.5, SENTE)), stringe: rampa(t, SENTE - 0.4, SENTE), ali: 0.3 });
  if (falco) return [lui];
  return [
    lui,
    bestia(i, "mercante", 3350, Y - 60, { yaw: -1, testaYaw: -0.95, testaPitch: -0.16, gx: -0.4, gy: -0.4, carico: 1, sorriso: 0.3, mastica: i.bocca("mercante") > 0.02 ? 0 : 0.5 + 0.5 * Math.sin(t * 4.2) }, { voce: "mercante" }),
    rocco(i, 1980, Y - 60, { yaw: 1, testaYaw: 0.95, testaPitch: 0.34, gy: 0.2, gx: 0.3 - 0.5 * calma, pena: 0.6, pup: 0.4, sorriso: -0.25, resp: 0, orecchie: [0.5, 0.5] }),
    zara(i, 2400, Y - 20, { acquattata: 0.5, yaw: 0.7, testaYaw: 0.55, testaPitch: -0.12, gx: -0.35, gy: -0.45, pup: 0.75, sorriso: -0.25, orecchie: [0.7, 0.7], resp: 0 }),
    bestia(i, "mulo", 1480, Y + 60, { seme: 1, basto: 1, yaw: 1.25, testaYaw: 1.2, collo: -0.3 }),
    bestia(i, "mulo", 2960, Y + 60, { seme: 4, basto: 1, yaw: 1.2, testaYaw: 1.3, collo: -0.5 }, { scala: 0.95 }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "gran_guado",
  mondoDa: 290,
  cielo: 2,
  tagli: [{ fino: SENTE, fuoco: "figure", primoPiano: false }, { fino: T.da(1) - 0.05, luogo: "aperto_crocevia", primoPiano: false }, { fino: T.da(2) - 0.12, primoPiano: false }, { fino: T.a(3) + 0.15, fuoco: "figure", primoPiano: false }, { fino: T.a(4) + 0.25, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [PALO.x + 40, 430, 1.7], a: [PALO.x + 40, 420, 1.9], morbida: true },
    { da: [4300, 1160, 1.6], a: [4300, 1170, 2.1], morbida: true },
    { da: [2330, 980, 0.86], a: [2330, 990, 0.9], morbida: true },
    { da: [3130, 740, 1.02], a: [3110, 730, 1.08], morbida: true },
    { da: [PALO.x + 40, 430, 1.9], a: [PALO.x + 40, 430, 1.9] },
    { da: [2330, 980, 0.88], a: [2330, 970, 0.86], morbida: true },
  ]), i.mondo),
  attori,
  // il Cordone è lì in mezzo, e quasi non si vede
  cose: (i) => (i.taglio.n === 1 ? [{ tipo: "rotolo", piano: "dietro", dati: { x: 4300, y: 1290, scala: 1.1, perso: 1 } }] : []),
}, { vita: { rocco: 0.2, zara: 0.2 }, gesti: [{ chi: "zara", gesto: "sollievo", su: "Registrato", dopo: 1 }] });
