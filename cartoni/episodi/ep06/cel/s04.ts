// s04 · Al banco delle castagne (p.3): il banco taglia il quadro in due, una metà per uno. Lei guarda le castagne come se non ne
// avesse mai viste.
import { aScatti } from "../../../cel/cast/cecca/gesti";
import { CASTAGNE } from "../../../cel/luoghi/orlo_mercato";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { biscia, cecca, gente, luceDi, sacco } from "./comune";

const X = CASTAGNE.x;
const Y = 1350;
function attori(i: Istante): Attore[] {
  const { t } = i;
  return [
    ...(i.taglio.n === 1 ? [] : gente(i, [[1800, -1, 3], [1960, -1, 1, "riccio"]])),
    cecca(i, X - 470, Y, { yaw: 0.5, ...aScatti(t, [[0, { testaYaw: 0.7 }], [2.4, { testaYaw: -0.8, testaPitch: -0.1 }], [4, { testaYaw: 0.8 }], [6.5, { testaYaw: 0.9, testaPitch: 0.15, furba: 1 }], [9.4, { testaYaw: -0.6 }]]) }),
    // il muso va su e giù lungo il banco: che cose curiose
    biscia(i, X + 440, Y, { yaw: -0.8, testaYaw: -0.85 + 0.12 * Math.sin(t * 0.9), testaPitch: 0.12 + 0.1 * Math.sin(t * 0.7), alzata: 0.85 + 0.08 * Math.sin(t * 0.8), lingua: Math.max(0, Math.sin(t * 2.1) - 0.6) * 2.4, testaRoll: 0.16 * Math.sin(t * 0.6), coda: 0.5 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s04"),
    cielo: 2,
    mondoDa: 80,
    peso: true,
    terreno: true,
    tagli: [{ fino: 5.1, primoPiano: false }, { fino: 9.3, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [X + 80, 1010, 1.06], a: [X + 80, 1010, 1.06] }, { da: [X + 290, 1160, 2], a: [X + 290, 1160, 2.1], morbida: true }, { da: [X + 80, 1010, 1.06], a: [X + 80, 1010, 1.06] }]), i.mondo),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose: (i): Cosa[] => [sacco(X - 330, Y + 8), sacco(X + 620, Y - 6, {}, "dietro"), { tipo: "castagne", piano: "davanti", dati: { x: X + 60, y: Y + 50, u: i.t - 2, quante: 5, seme: 4 } }],
  },
  { vita: { cecca: 0.2 } },
));
