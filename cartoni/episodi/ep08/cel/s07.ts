// s07 · Sentenze corte (p.7): tre quadri fermi, sempre lo stesso: la fila nel sole, nella nuvola, sulla lastra stretta. A
// ogni frase tutti obbediscono, un attimo dopo.
import { TAPPE } from "../../../cel/luoghi/salita_pietre";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, tra, va } from "./comune";
import { fila } from "./fila";

const TAPPA = [TAPPE.sole.x, TAPPE.nuvola.x, TAPPE.lastra.x];
function attori(i: Istante): Attore[] {
  const n = i.taglio.n;
  const x = TAPPA[n] + 640;
  const u = i.t - i.taglio.da;
  if (n === 0) {
    // si va; la sentenza; e ci si siede tutti, uno dopo l'altro
    const giu = dice(i, "Si dorme qui");
    const m = va(i.t, -2, giu + 0.6, 520);
    return fila(i, x - 300 + m.d, 0, {
      scala: 0.62, strada: m.d, vivo: m.vivo,
      posa: (k) => {
        const s = liscio(rampa(i.t, giu + 0.8 + 0.16 * k, giu + 1.5 + 0.16 * k));
        if (k === 0) return { testaPitch: tra(-0.1, 0.05, s), testaYaw: tra(1.1, 0.5, da(i, "Nuvola bassa", -0.3, 0.4)), bocca: i.bocca("montanaro") };
        return k === 1 || k === 3 ? { inPiedi: 1 - s } : k === 4 ? { siede: s } : [5, 6, 9].includes(k) ? { ritta: s } : { accucciato: s };
      },
    });
  }
  if (n === 1) {
    const ferma = dice(i, "Si passa a uno");
    return fila(i, x - 40, 0, { scala: 0.62, strada: 200, vivo: 0, posa: (k) => ({ testaPitch: k ? tra(-0.12, 0.14, liscio(rampa(i.t, ferma + 0.7 + 0.12 * k, ferma + 1.2 + 0.12 * k))) : 0.18, ...(k ? {} : { testaYaw: 0.6, bocca: i.bocca("montanaro") }) }) });
  }
  return fila(i, x - 420 + 62 * u, 0, { scala: 0.62, strada: 62 * u + 200, posa: (k) => (k ? { testaPitch: 0.08 } : { testaPitch: -0.24, gy: -0.5 }) });
}
const quadro = (k: number) => {
  const alto = [860, 848, 848][k];
  const x = k === 2 ? TAPPA[2] - 310 : TAPPA[k];
  return { da: [x, alto, 0.64], a: [x, alto, 0.64] } as const;
};
export const regia: Regia = popola(recita(
  {
    ...FILM("s07"),
    luogo: "salita_pietre",
    mondoDa: 190,
    tagli: [{ fino: 5.05, primoPiano: false }, { fino: 8.85, primoPiano: false, sfuma: 0.8 }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [quadro(0), quadro(1), quadro(2)]), i.mondo),
    meteo: (i) => ({ vento: [0.3, 0.15, 0.4][i.taglio.n], nebbia: [0.1, 0.9, 0.35][i.taglio.n] }),
    attori,
  },
  { vita: 0.7 },
), { quanto: 0.7, seme: 5 });
