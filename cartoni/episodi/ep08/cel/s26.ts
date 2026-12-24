// s26 · Un falco dritto (p.18): il falco solo in un cielo grande, dritto. La gente minuscola in fondo, che non guarda in su.
// Non si va da lui.
import { battito } from "../../../cel/cast/cecca/ali";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione/index";
import { FILM, sta } from "./comune";
import { fila } from "./fila";

function attori(i: Istante): Attore[] {
  const u = i.t / i.durata;
  const d = 34 * i.t;
  // batte tre volte, poi plana
  const f = i.t % 3.4;
  return [
    sta(i, "artiglio", 1, 1700 + 2900 * u, 330 - 20 * u, { yaw: 1.35, testaYaw: 1.35, busto: 1, ali: 1, raccolte: 1, colpo: f < 1.35 ? battito(f / 0.45) : 0.22, punta: -0.02 }, { scala: 0.85, bocca: "", appoggia: false }),
    ...fila(i, 3500 + d, 0, { scala: 0.2, strada: d, terra: () => 1268, posa: () => ({}) }).map((a) => ({ ...a, x: 7000 - a.x - 600, posa: { ...a.posa, yaw: -1.25, testaYaw: -1.1, testaPitch: 0.1 } })),
  ];
}
export const regia: Regia = recita(
  {
    ...FILM("s26"),
    luogo: "pietre_incise",
    mondoDa: 550,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([3150, 880, 0.62], [3200, 880, 0.62], i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.3 }),
    attori,
  },
  { vita: 0.3 },
);
