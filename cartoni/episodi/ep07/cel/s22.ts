// s22 · Un dito (p.14): corno e pietra, niente altro. Slitta. Le zampe di tutti si fermano a mezz'aria, e per tre secondi
// non si sente niente. Poi lo storto rimorde, e si torna subito da lui.
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { FILM, PRESA, agganciato, dice, funi, imbraco, sta, tra, zara } from "./comune";

const slitta = (i: Istante) => dice(i, "slittò") + 0.1;
/** Rimorde appena la narratrice dice «Poi lo storto»: un attimo prima, l'aggancio si vede. */
const morde = (i: Istante) => dice(i, "Poi lo storto") - 0.55;

function attori(i: Istante): Attore[] {
  const via = rampa(i.t, slitta(i), slitta(i) + 0.22) - rampa(i.t, morde(i), morde(i) + 0.14);
  const sforzo = rampa(i.t, slitta(i), slitta(i) + 0.2) * (1 - rampa(i.t, morde(i) + 0.2, morde(i) + 1.4));
  const duro: PosaRocco = { brina: 0.95, pietra: 0.8, trema: 0.3 + 0.7 * sforzo, spinta: 0.6 + 0.3 * sforzo, chiuso: 0.32 + 0.5 * sforzo, fiato: 0 };
  const lui = agganciato(i, duro, via);
  if (i.taglio.n !== 1) {
    const dopo = rampa(i.t, morde(i) + 0.8, morde(i) + 2.2);
    return i.taglio.n === 0 ? [lui] : [
      lui,
      zara(i, 2290, 1300, { inPiedi: 1, ampiezza: 0, yaw: 0.85, testaYaw: 0.95, testaPitch: tra(-0.2, -0.08, dopo), collo: 0.5, gx: 0.5, gy: -0.25, orecchie: [0.1 + 0.35 * dopo, 0.1 + 0.35 * dopo], sorpresa: 0.7 * (1 - dopo), chiuso: 0.5 * dopo * (1 - rampa(i.t, morde(i) + 2.8, morde(i) + 3.4)), pup: tra(0.36, 0.56, dopo) }, { scala: 1.05 }),
    ];
  }
  // fermi a mezz'aria: nessuno respira
  const fermi = { resp: 0, orecchie: [0, 0] as [number, number], testaRoll: 0 };
  return [
    lui,
    sta(i, "stambecco", 3, 3960, 1300, { yaw: 1.1, testaYaw: -0.6, seme: 2, zoccoloA: [-20, -70, 96], zoccoloSu: 1, sorpresa: 1, ...fermi }),
    sta(i, "giurato", 4, 4330, 1310, { yaw: 0.4, testaYaw: -0.8, seme: 1, sorpresa: 1, ...fermi }),
    sta(i, "capocava", 1, 2090, 1330, { yaw: 0.3, testaYaw: 0.75, mani: [[-14, -140, 58], [16, -150, 60]], sorpresa: 1, ...fermi }),
    sta(i, "riccio", 2, 1860, 1370, { capo: 1, yaw: 0.6, testaYaw: 0.8, testaPitch: -0.15, mani: [[-26, -120, 40], [26, -126, 46]], ritti: 1, sorpresa: 1, ...fermi }),
    sta(i, "fagotto", 6, 1660, 1380, { yaw: 0.7, testaYaw: 0.8, testaPitch: -0.15, ciuffo: 1.2, coda: 1, sorpresa: 1, ...fermi }),
    zara(i, 2340, 1350, { yaw: 0.8, testaYaw: 0.9, testaPitch: -0.15, alza: 0.8, coda: 0.9, gonfia: 0.5, sorpresa: 1, gx: 0.5, gy: -0.3, pup: 0.3, ...fermi }),
  ];
}
const cose = (i: Istante): Cosa[] => (i.taglio.n === 1 ? [funi([[3080, 830, 2120, 1110], [3330, 850, 3900, 1080], [3360, 930, 4260, 1110]], 0.7, "dietro"), ...imbraco()] : imbraco());
export const regia: Regia = recita(
  {
    ...FILM("s22"),
    luogo: "argine",
    mondoDa: 430,
    tagli: [{ fino: 3.94, primoPiano: false }, { fino: 6.5, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      scossa(
        i.taglio.n === 0
          ? { x: PRESA.x - 10, y: PRESA.y - 60, z: 2.5 }
          : respiro(perTaglio(i, [{ da: [0, 0, 1], a: [0, 0, 1] }, { da: [2980, 930, 0.64], a: [2980, 930, 0.64] }, { da: [2700, 800, 1.7], a: [2720, 810, 1.35], morbida: true }]), i.taglio.n === 1 ? 0 : i.mondo),
        i.t, morde(i), 9, 0.5,
      ),
    meteo: (i) => ({ vento: i.taglio.n === 1 ? 0.02 : 0.25, nebbia: 0.1, piena: 0.9 }),
    attori,
    cose,
  },
  { vita: { rocco: 0.25, zara: 0.4, stambecco: 0, giurato: 0, capocava: 0, riccio: 0, fagotto: 0 } },
);
