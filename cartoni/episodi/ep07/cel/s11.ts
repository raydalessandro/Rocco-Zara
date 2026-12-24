// s11 · La più bella della cava (p.8): sempre la stessa inquadratura, di fronte all'incastro. Tre pietre dritte, tre no.
// L'ultima volta non fa ridere.
import { VUOTO } from "../../../cel/luoghi/argine_chiave";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { clamp, liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, sta, tra } from "./comune";

/** Le tre prove: quando arriva all'incastro, e quando salta via. L'ultima cade mentre il capocava sta zitto. */
const prove = (i: Istante): [number, number][] => {
  const a = dice(i, "Portarono la più bella");
  const via = dice(i, "la sputò");
  const passo = (via - a) / 3;
  return [[a + passo * 0.6, a + passo], [a + passo * 1.6, a + passo * 2], [via - 0.7, via + 0.1]];
};
/** Dove sta la pietra: sale dalle zampe, si appoggia, e scivola fuori girando. */
function pietra(t: number, [arriva, salta]: [number, number]): { x: number; y: number; gira: number; dentro: boolean } | null {
  const u = t - salta;
  if (t < arriva - 0.75 || u > 1.05) return null;
  const su = liscio(rampa(t, arriva - 0.75, arriva));
  const via = Math.max(0, u);
  const slitta = rampa(t, salta - 0.22, salta);
  return {
    x: tra(3120, VUOTO.x + 40, su) + 24 * slitta + 420 * via,
    y: tra(1290, VUOTO.y - 40, su) + 30 * slitta - 260 * via + 1150 * via * via,
    gira: tra(-0.12, 0, su) + 0.1 * slitta + 2.1 * via,
    dentro: u < 0,
  };
}
const adesso = (i: Istante) => prove(i).map((p) => pietra(i.t, p)).find((p) => p) ?? null;

function attori(i: Istante): Attore[] {
  const P = prove(i);
  // tutti la seguono con gli occhi; ogni volta un poco più tardi
  const salti = P.reduce((m, [, s]) => Math.max(m, rampa(i.t, s, s + 0.12) * (1 - rampa(i.t, s + 0.7, s + 1.3))), 0);
  const spinge = P.reduce((m, [a, s]) => Math.max(m, rampa(i.t, a - 0.7, a) * (1 - rampa(i.t, s, s + 0.25))), 0);
  const giu = da(i, "E la chiave giusta", 0.4, 1);
  const parla = da(i, "Serve la chiave", -0.5, 0.6);
  // il capocava la tiene sotto con le zampe, finché non salta via
  const regge = P.reduce((m, [a, s]) => Math.max(m, rampa(i.t, a - 0.75, a - 0.1) * (1 - rampa(i.t, s, s + 0.3))), 0);
  const mani = (d: number) => [[-26 * d, -150, 40], [26 * d, -154, 46]] as const;
  return [
    sta(i, "stambecco", 3, 3560, 1420, { yaw: -1, testaYaw: -0.95, testaPitch: -0.12 + 0.32 * salti + 0.2 * giu, seme: 2, sorpresa: 0.7 * salti, gy: 0.5 * salti }),
    sta(i, "capocava", 1, 2520, 1430, {
      yaw: 0.7, testaYaw: tra(0.75, 0.2, parla) + 0.35 * giu, testaPitch: tra(-0.3 + 0.3 * salti, 0.05, parla) + 0.14 * giu, gx: tra(0.6, 0.1, parla), gy: tra(-0.5 + salti, 0, parla) + 0.5 * giu,
      mani: [[tra(-26, 34, regge), tra(-150, -186, regge), 40], [tra(26, 78, regge), tra(-154, -176, regge), 46]], opera: Math.max(spinge, regge), sorpresa: 0.6 * salti, triste: 0.3 + 0.5 * giu, sorriso: -0.3,
    }, { scala: 1.5 }),
    sta(i, "riccio", 2, 2960, 1440, { capo: 1, yaw: -0.6, testaYaw: -0.55 + 0.6 * salti, testaPitch: -0.35 + 0.4 * salti, mani: mani(0.8), opera: spinge, ritti: salti, sorpresa: salti, gy: -0.3 + 0.7 * giu, sorriso: -0.2 }, { scala: 1.45 }),
    sta(i, "fagotto", 5, 1990, 1440, { yaw: 0.7, testaYaw: 0.75, testaPitch: -0.3 + 0.45 * salti, ciuffo: salti, coda: 0.7 * salti, gx: 0.5, gy: -0.4 + 0.8 * giu, sorriso: -0.1 }, { scala: 1.45 }),
  ];
}
function cose(i: Istante): Cosa[] {
  const p = adesso(i);
  return p ? [{ tipo: "pietra_dritta", piano: p.dentro ? "dietro" : "davanti", dati: { x: p.x, y: p.y, s: 1.08, gira: p.gira } }] : [];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s11"),
    luogo: "argine_chiave",
    mondoDa: 210,
    tagli: [{ fino: 99, primoPiano: false }],
    // ferma: è la stessa inquadratura a fare la battuta. Si stringe un poco solo alla fine
    camera: (i) => respiro(camTra([VUOTO.x, 900, 0.74], [VUOTO.x - 130, 930, 0.84], liscio(clamp((i.t - dice(i, "Serve la chiave")) / 5))), i.mondo),
    meteo: () => ({ vento: 0.15, nebbia: 0.12 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "capocava", gesto: "malinconia", su: "ormai", dopo: 0.3 }, { chi: "riccio", gesto: "malinconia", su: "ormai", dopo: 0.7 }] },
));
