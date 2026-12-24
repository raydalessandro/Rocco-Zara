// s05 · Registrato (p.5): l'ombra prima del falco. Lui in cima al palo, lei sotto, dritta: non abbassa gli occhi. Riparte
// dritto.
import { battito } from "../../../cel/cast/cecca/ali";
import { PALO, PEDANA } from "../../../cel/luoghi/forterocca_piazza";
import type { Attore, Istante, OmbraATerra, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, sta, tra } from "./comune";

/** I piedi del falco sul palo. */
const SU = { x: PALO.x, y: PALO.cima + 6 } as const;
const arrivo = (i: Istante) => dice(i, "Si posò");
const S = 0.8;

function falco(i: Istante): Attore {
  const a = arrivo(i);
  const via = dice(i, "Registrato", 1) + 1.15;
  if (i.t >= via) {
    const u = i.t - via;
    const v = u * u * 520 + 60 * u;
    return sta(i, "artiglio", 1, SU.x + v, SU.y - 0.32 * v, { yaw: 1.3, testaYaw: 1.3, busto: rampa(u, 0, 0.35), ali: 1, raccolte: rampa(u, 0.1, 0.5), colpo: battito(u * 2.6), punta: -0.1 }, { scala: S, appoggia: false });
  }
  const scende = liscio(rampa(i.t, a - 1.7, a));
  const posato = rampa(i.t, a - 0.35, a + 0.2);
  const conto = da(i, "Il dovuto della", -0.3, 0.5);
  const lei = da(i, "La Conca paga", -0.2, 0.6);
  return sta(i, "artiglio", 1, SU.x - 1100 * (1 - scende), SU.y - 620 * (1 - scende), {
    yaw: tra(1.2, -0.45, posato), testaYaw: tra(1.2, tra(-0.2, -0.75, conto), posato) + 0.35 * lei, testaPitch: 0.22 * conto, busto: 1 - posato, ali: tra(1, 0.3, rampa(i.t, a, a + 0.6)), raccolte: 1 - rampa(i.t, a - 0.5, a - 0.05), colpo: i.t < a - 0.7 ? 0.2 : battito((i.t - a) * 3) * (1 - rampa(i.t, a, a + 0.3)),
    stringe: rampa(i.t, a + 0.15, a + 0.6), punta: 0.25 * (1 - posato),
  }, { scala: S, appoggia: false });
}
function attori(i: Istante): Attore[] {
  const a = arrivo(i);
  const vede = rampa(i.t, a - 1.3, a - 0.5);
  const parla = da(i, "La Conca paga", -0.4, 0.5);
  const no = da(i, "Non il dovuto", -0.2, 0.4);
  const via = liscio(rampa(i.t, dice(i, "Registrato", 1) + 1.2, dice(i, "Registrato", 1) + 2));
  const lei = sta(i, "leonessa", 1, PEDANA.x - 560, 1340, {
    yaw: tra(0.45, 0.6, parla), testaYaw: tra(tra(0.1, 0.75, vede), 1.05, via), testaPitch: tra(0, -0.34, vede) - 0.04 * no, gx: 0.35, gy: -0.45 * vede, collo: 0.8, inPiedi: vede, ampiezza: 0, rabbia: 0.2 * no, coda: 0.15 + 0.2 * no, sorriso: -0.15 * no,
  });
  if (i.taglio.n >= 1 && i.taglio.n !== 3) return i.taglio.n === 1 ? [falco(i)] : [falco(i), lei];
  return [
    falco(i), lei,
    sta(i, "capocava", 1, 1420, 1370, { yaw: 0.8, testaYaw: 0.85, testaPitch: -0.3 * vede, sorpresa: 0.4 * vede }, { bocca: "" }),
    sta(i, "riccio", 2, 3150, 1380, { capo: 1, yaw: -0.8, testaYaw: -0.6, testaPitch: -0.35 * vede, ritti: 0.7 * vede }, { bocca: "" }),
    sta(i, "giurato", 4, 3420, 1350, { seme: 4, yaw: -0.8, testaPitch: -0.2 * vede }, { bocca: "" }),
  ];
}
/** L'ombra attraversa la piazza prima di lui. */
function ombre(i: Istante): OmbraATerra[] {
  const u = rampa(i.t, 1.4, arrivo(i) - 0.5);
  if (u <= 0 || u >= 1) return [];
  return [{ x: tra(900, 3300, u), y: 1360, a: 300, b: 46, forza: 0.7 * Math.min(1, 6 * u, 6 * (1 - u)) }];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s05"),
    luogo: "forterocca_piazza",
    mondoDa: 130,
    tagli: [{ fino: 7.43, primoPiano: false }, { fino: 12.68, primoPiano: false }, { fino: 17.99, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2400, 880, 0.63], a: [2420, 870, 0.65] },
          { da: [2500, 440, 1.25], a: [2495, 425, 1.33] },
          { da: [2180, 960, 0.98], a: [2170, 950, 1.06] },
          { da: [2420, 870, 0.65], a: [2440, 870, 0.65] },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.2 }),
    attori,
    ombre,
  },
  { gesti: [{ chi: "leonessa", gesto: "fierezza", su: "Non il dovuto", dopo: 0.2 }] },
), { senza: ["uccelli"] });
