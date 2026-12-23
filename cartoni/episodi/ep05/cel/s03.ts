// s03 · Una voce nella fila (p.2): dalle schiene della fila esce una voce; poi le schiene si aprono, e c'è il tasso.
import { FALCATA_GIURATO } from "../../../cel/cast/giurato";
import { GIUNTE } from "../../../cel/cast/tasso/gesti";
import { quadro, taglio } from "../../../cel/inquadrature";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { aPasso, alla, muto, riccio, rocco, tasso, testa, va, zara } from "./comune";

const TASSO = { x: 2330, y: 1290 };
const Q = [
  { da: [2480, 930, 0.74], a: [2450, 940, 0.78], morbida: true },
  { da: [2330, 1060, 1.35], a: [2330, 1060, 1.42], morbida: true },
  { ...quadro("minaccia", [testa("tasso", TASSO.x, TASSO.y)], { verso: 1, testa: 0.26, su: 0.44 }) },
  { da: [2780, 760, 1.05], a: [2780, 760, 1.05] },
] as const;
function attori(i: Istante): Attore[] {
  const { t } = i;
  // le schiene si aprono: uno a sinistra, uno a destra
  const via = va(t, alla(i, "per il bene") + 0.5, 1.9, 420);
  const guarda = t > alla(i, "ascoltava tutti");
  const lui = tasso(i, TASSO.x, TASSO.y, { yaw: 0.25, testaYaw: 0.2 + 0.25 * Math.sin(t * 0.9), mani: GIUNTE, sorriso: 0.6, gx: guarda ? 0.9 * Math.sin(t * 1.3) : 0.3, gy: guarda ? -0.35 : 0 });
  const fila = [
    muto(i, 1640, 1262, { seme: 5, yaw: 1.1 }),
    riccio(i, 1900, 1290, { seme: 1, yaw: 1, corda: 1 }),
    muto(i, 2760, 1262, { seme: 3, yaw: -2.4 }),
  ];
  if (i.taglio.n === 3) return [rocco(i, 3000, 1330, { yaw: -0.85, testaYaw: -0.95, testaPitch: 0.1, gx: -0.5, gy: 0.25, sorriso: 0, orecchie: [0.1, 0.3] })];
  if (i.taglio.n === 2) return [...fila, lui];
  // la voce c'è già, chi parla non ancora
  const schiene = [
    muto(i, 2250 - via.d, 1370, { ...aPasso(via, -1.7, FALCATA_GIURATO), seme: 1 }),
    muto(i, 2330 + via.d, 1400, { ...aPasso(via, 1.8, FALCATA_GIURATO), seme: 2 }),
  ];
  const due = i.taglio.n === 0 ? [zara(i, 2990, 1450, { yaw: -2.4, testaYaw: -2.2 }), rocco(i, 3610, 1450, { yaw: -2.1, testaYaw: -1.9 })] : [];
  return [...fila, ...(i.taglio.n === 0 ? [] : [lui]), ...schiene, ...due];
}
export const regia: Regia = popola(recita(
  {
    luogo: "forterocca_porta",
    fondale: "giorno",
    cielo: 2,
    mondoDa: 130,
    peso: true,
    tagli: [{ fino: 7.3, primoPiano: false }, { fino: 10.3, primoPiano: false }, taglio({ ...Q[2], fuoco: "figure" } as never, 13, { primoPiano: false }), { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, Q as never), i.mondo),
    luce: (i) => luceFilm("ep05", "s03", i.t / i.durata),
    meteo: () => ({ vento: 0.25 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "dubbio", su: "non guardava", dopo: 0.3 }] },
), { quanto: 0.2 });
