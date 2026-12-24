// s04 · Vecchia (p.4): Zara davanti alla pietra più liscia; la zampa ci passa sopra da sola. Poi guarda oltre il bordo, un
// ricordo che non arriva.
import { INCISA, TERRA } from "../../../cel/luoghi/forterocca_pozzo";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { TAU, liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, alPasso, da, sta, tra, va, zara } from "./comune";

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 1) return [];
  if (i.taglio.n === 0) {
    const m = va(i.t, -0.6, 4.2, 900);
    const siede = liscio(da(i, "davanti", -0.3, 0.8));
    return [
      zara(i, INCISA.x - 1240 + m.d, TERRA, {
        ...alPasso(m, tra(1.3, 0.75, siede)), inPiedi: 1 - siede, testaYaw: tra(1.15, 0.9, siede), testaPitch: tra(0, -0.3, siede), gx: 0.5, gy: -0.3 * siede, sorpresa: 0.3 * siede, coda: 0.2,
      }),
    ];
  }
  const via = liscio(da(i, "Qualcosa", 0.2, 1.4));
  const lascia = liscio(da(i, "e non si fermò", 0, 1));
  return [
    sta(i, "giurato", 4, INCISA.x + 760, TERRA - 10, { seme: 4, yaw: -0.8, testaYaw: tra(-0.9, -0.55, via), testaPitch: 0.18, sorriso: 0.15 }, { bocca: "giurati" }),
    zara(i, INCISA.x - 430, TERRA + 10, {
      yaw: 0.65, testaYaw: tra(tra(0.95, -0.55, via), 0.4, lascia), testaPitch: tra(tra(-0.26, -0.12, via), -0.05, lascia), gx: tra(tra(0.5, -0.7, via), 0.1, lascia), gy: tra(tra(-0.4, -0.35, via), 0.2, lascia), pup: tra(0.5, 0.58, via), sorriso: 0.05, coda: 0.1 + 0.25 * via * (1 - lascia),
    }),
  ];
}
function cose(i: Istante): Cosa[] {
  if (i.taglio.n !== 1) return [];
  const u = i.t - i.taglio.da;
  // la zampa segue il cerchio, da sola
  const a = -2.4 + (u / 4.4) * TAU * 0.62;
  return [{ tipo: "zampa", piano: "davanti", dati: { x: INCISA.x - 40 + 150 * Math.cos(a), y: INCISA.y + 40 + 105 * Math.sin(a), angolo: 0.5 - 0.1 * Math.sin(a), scala: 1.5 } }];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s04"),
    luogo: "forterocca_pozzo",
    mondoDa: 100,
    tagli: [{ fino: 5.72, primoPiano: false }, { fino: 10.07, primoPiano: true, sfuma: 0.6 }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [1900, 930, 0.74], a: [2020, 920, 0.86], morbida: true }, { da: [INCISA.x, INCISA.y + 20, 1.7], a: [INCISA.x + 10, INCISA.y + 30, 1.85] }, { da: [2260, 1010, 1], a: [2230, 1040, 1.12], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.15 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "zara", gesto: "dubbio", su: "memoria", dopo: 0.1, forza: 0.7 }] },
), { quanto: 0.6 });
