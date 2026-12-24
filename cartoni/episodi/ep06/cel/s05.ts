// s05 · Ci penso io (p.3): la camera sta ferma sulla pietra e aspetta. La slitta entra, prende la pietra, e tutto va in aria.
import { FALCATA_FAGOTTO } from "../../../cel/cast/fagotto";
import { clamp, dado } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, fagotto, gente, lancio, luceDi, sacco } from "./comune";

const PIETRA = { x: 2140, y: 1392 };
const Y = 1380;
const V = 980;
const botto = (i: Istante) => alla(i, "la pietra sbagliata") + 0.15;
/** Dove sta la slitta: arriva sempre più veloce, tocca, si pianta. */
const slitta = (t: number) => (t < 0 ? PIETRA.x - 380 + V * t - 90 * t * t : PIETRA.x - 380 + 40 * clamp(t * 5));
function attori(i: Istante): Attore[] {
  const u = i.t - botto(i);
  const davanti = slitta(Math.min(0, u)) + 470;
  const f = lancio(u, { x: PIETRA.x + 90, y: Y - 20, vx: 330, vy: 860, terra: Y, gira: 1 });
  const corsa = Math.abs(davanti) / FALCATA_FAGOTTO;
  const lui = u < 0
    ? fagotto(i, davanti, Y + 6, { ritta: 0.12, yaw: 1.2, testaYaw: 0.9, passo: corsa * Math.PI * 2, sorpresa: 0.7, coda: 0.8, ciuffo: 0.6 })
    : fagotto(i, f.x, f.y, { ritta: f.vola ? 0.6 : 1, yaw: 0.7, testaYaw: 0.3, sorpresa: 1, coda: 1, ciuffo: 1.3, mani: [[-46, -120, 20], [46, -120, 20]] }, { appoggia: !f.vola });
  return [...gente(i, [[1560, 1, 2], [2700, -1, 5], [3000, -1, 1]]), lui];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s05"),
    cielo: 2,
    mondoDa: 100,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: () => ({ x: 2180, y: 930, z: 0.86 }),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose: (i): Cosa[] => {
      const u = i.t - botto(i);
      const r = dado(61);
      const su = clamp((0.05 - u) * 40);
      const x = slitta(u);
      const lanciate = u > 0 ? Array.from({ length: 6 }, (_, k) => { const a = lancio(u - 0.02 * k, { x: x - 120 + (k % 3) * 150, y: Y - 100 - (k > 2 ? 150 : 0), vx: -120 + ((k * 5) % 6) * 190 + r() * 60, vy: 520 + ((k * 7) % 5) * 110 + r() * 90, terra: Y + 10 + r() * 60, gira: 2 + r() * 3 }); return sacco(a.x, a.y, { gira: a.gira, ombra: !a.vola }); }) : [];
      return [
        { tipo: "mucchio", piano: "davanti", dati: { x: PIETRA.x + 60, y: PIETRA.y, quante: 1, s: 0.66 } },
        { tipo: "slitta", piano: "dietro", dati: { x, y: Y, scala: 0.86, gira: u > 0 ? 0.1 * Math.exp(-u * 3) * Math.cos(u * 14) + 0.02 : 0.012 * Math.sin(i.t * 21), carico: su } },
        ...lanciate,
      ];
    },
  },
  {},
));
