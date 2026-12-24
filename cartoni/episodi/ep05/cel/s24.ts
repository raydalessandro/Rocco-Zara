// s24 · Per oggi poteva bastare (p.15): il molo vive al centro, Rocco di lato. Il vuoto attorno a lui stavolta è leggero.
import { FALCATA_GIURATO } from "../../../cel/cast/giurato";
import { FALCATA_RICCIO } from "../../../cel/cast/riccio";
import { MOLO } from "../../../cel/luoghi/conca_molo_nuovo";
import { camTra, perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { alla, muto, riccio, rocco } from "./comune";

const R = { x: 760, y: 1266 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const va = (da: number, v: number, verso: 1 | -1, falcata: number) => ({ x: da + v * t * verso, yaw: 1.25 * verso, testaYaw: 1.15 * verso, passo: ((v * t) / Math.sin(1.25) / falcata) * Math.PI * 2 + 0.001, ampiezza: 1 });
  const g = ([[1500, 130, 1, 1], [3900, 145, -1, 2], [2700, 120, 1, 3], [5400, 150, -1, 4]] as const).map(([da, v, verso, seme]) => { const { x, ...p } = va(da, v, verso, FALCATA_GIURATO); return muto(i, x, MOLO.piedi + (seme % 2) * 14, { seme, ...p }); });
  const q = ([[2050, 95, 1, 1], [2170, 95, 1, 2], [2300, 95, 1, 3], [3500, 88, -1, 4]] as const).map(([da, v, verso, seme]) => { const { x, ...p } = va(da, v, verso, FALCATA_RICCIO); return riccio(i, x, MOLO.piedi + 18, { seme, corda: seme === 2 ? 1 : 0, ...p }); });
  const usato = rampa(t, alla(i, "mi hanno usato bene") - 0.2, alla(i, "mi hanno usato bene") + 0.8);
  const basta = rampa(t, alla(i, "bastare") - 0.4, alla(i, "bastare") + 0.6);
  // sta di spalle al muretto e guarda il molo: verso destra
  return [...g, ...q, rocco(i, R.x, R.y, { yaw: 0.95, testaYaw: 0.9, testaPitch: lerp(0.14, 0.04, usato), siede: 1, gx: 0.3, sorriso: lerp(0, 0.4, usato) + 0.15 * basta, pena: 0.35 * (1 - usato), orecchie: [0.2 * (1 - usato), 0.2 * (1 - usato)] })];
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo_nuovo",
    fondale: "tramonto",
    cielo: 6,
    mondoDa: 730,
    peso: true,
    terreno: true,
    tagli: [{ fino: 8.9, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(i.taglio.n === 0 ? camTra([2500, 900, 0.66], [2060, 900, 0.66], rampa(i.t, 0, 8.9), true) : perTaglio(i, [{ da: [0, 0, 1], a: [0, 0, 1] }, { da: [1290, 880, 0.88], a: [1240, 890, 0.94], morbida: true }]), i.mondo),
    luce: (i) => luceFilm("ep05", "s24", i.t / i.durata),
    meteo: () => ({ vento: 0.12, piena: 0 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "sollievo", su: "poteva bastare", dopo: 0.4 }] },
));
