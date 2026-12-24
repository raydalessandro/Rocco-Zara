// s03 · Linci dappertutto (p.2): la riva intera, poi una lince dopo l'altra.
import { CUSTODE, PASSERELLA } from "../../../cel/luoghi/vespro_riva";
import { camTra, perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { type PosaLince, passoLince } from "../../../cel/cast/lince/posa";
import { ondeggia, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { att, linceSta, luceLago, ombraDi } from "./vespro";

interface Una { x: number; y: number; seme: number; posa: Partial<PosaLince>; va?: number }
const GENTE: readonly Una[] = [
  { x: 260, y: PASSERELLA.y, seme: 1, posa: { yaw: 0.9, testaYaw: 0.8 } },
  { x: 690, y: PASSERELLA.y, seme: 2, posa: { inPiedi: 1, yaw: -0.9, testaYaw: -0.7 } },
  { x: 1180, y: 1262, seme: 3, posa: { yaw: 0.5, testaYaw: 0.9 } },
  { x: 2280, y: 1270, seme: 4, posa: { inPiedi: 1, yaw: 1.2, testaYaw: 1.1 }, va: 24 },
  { x: 2010, y: 1300, seme: 6, posa: { yaw: -0.7, testaYaw: -0.9 } },
  { x: 3430, y: 1262, seme: 9, posa: { inPiedi: 1, yaw: -0.8, testaYaw: -0.5 } },
  { x: 3900, y: 1300, seme: 5, posa: { yaw: 0.4, testaYaw: 0.2 } },
  { x: CUSTODE.x + 480, y: 1290, seme: 7, posa: { yaw: -0.6, testaYaw: -0.7 } },
];
const dove = (g: Una, i: Istante) => g.x + (g.va ?? 0) * i.t;

export const regia: Regia = popola(recita({
  luogo: "vespro_riva",
  fondale: fondaleFilm("ep02", "s03"),
  peso: true,
  inerzia: true,
  cielo: 1,
  tagli: [{ fino: 5.25, primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
  camera: (i) =>
    respiro(i.taglio.n === 0 ? camTra([1560, 890, 0.64], [1900, 905, 0.68], i.taglio.u) : perTaglio(i, [{ da: [0, 0, 1], a: [0, 0, 1] }, { da: [520, 1010, 1.12], a: [3420, 1030, 1.12], morbida: true }]), i.mondo),
  luce: (i) => luceLago(i, "s03"),
  meteo: () => ({ vento: 0.25, nebbia: 0.4, luccichii: 0.3 }),
  attori: (i): Attore[] =>
    GENTE.map((g, k) => {
      const E = linceSta(i, g.seme, [1.2 + k * 0.7, 5.9 + k * 0.8]);
      // ognuna ha da fare: guarda di qua, guarda di là
      const gira = ondeggia(i.mondo * 0.35, g.seme * 3) * 0.28;
      return att("lince", { x: dove(g, i), y: g.y }, { ...E, ...g.posa, testaYaw: (g.posa.testaYaw ?? 0) + gira, ...(g.va ? { passo: passoLince((g.va * i.t) / Math.sin(1.2)) + 0.01 } : {}) });
    }).concat([{ chi: "lince", x: 1395, y: 1285, scala: 0.6, posa: { ...linceSta(i, 8, [3.3, 7.6]), piccola: 1, yaw: -0.4, testaYaw: 0.5 * rampa(i.t, 6.6, 7.4) - 0.4, sorpresa: 0.3 } as PosaLince }]),
  ombre: (i) => GENTE.map((g) => ombraDi(dove(g, i), g.y, 190)).concat(ombraDi(1395, 1285, 110)),
}));
