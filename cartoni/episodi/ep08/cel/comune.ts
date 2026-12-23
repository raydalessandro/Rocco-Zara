// Quello che le scene di ep08 hanno in comune: le luci dell'estate in alto, dalla prima luce alla sera, e la gente della
// Conca che sta o cammina in fila, ognuno col suo passo. Gli attrezzi delle parole (`dice`, `da`) sono quelli di ep07.
import { FALCATA_GIURATO } from "../../../cel/cast/giurato/index";
import { FALCATA_MONTANARO } from "../../../cel/cast/montanaro/index";
import { passoDi as passoZoccoli } from "../../../cel/cast/montanaro/posa";
import { passoDi } from "../../../cel/cast/orso/posa";
import { FALCATA_RICCIO } from "../../../cel/cast/riccio/index";
import { FALCATA_STAMBECCO } from "../../../cel/cast/stambecco/index";
import { FALCATA_TASSO } from "../../../cel/cast/tasso/gesti";
import { LUCE_ALBA_ROSA, LUCE_TORCE } from "../../../cel/luoghi/forterocca/comune/fuochi";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { sta } from "../../ep07/cel/comune";

export { alPasso, da, dice, rocco, sta, tra, va, zara } from "../../ep07/cel/comune";

// ------------------------------------------------------------------- luci --
/** La prima luce, rosa: le partenze. */
export const ALBA = { fondale: "tramonto", luce: () => LUCE_ALBA_ROSA, cielo: 3, peso: true } satisfies Partial<Regia>;
export const GIORNO = { fondale: "giorno", luce: () => LUCI.giorno, cielo: 1, peso: true } satisfies Partial<Regia>;
/** Il terzo giorno: la luce dura del litigio, senza calore. */
const DURA_ = mescolaLuce(LUCI.giorno, LUCI.albaLavata, 0.45);
export const DURA = { fondale: "giorno", luce: () => DURA_, cielo: 5, peso: true } satisfies Partial<Regia>;
/** Il sole basso delle promesse. */
export const BASSO = { fondale: "tardoPomeriggio", luce: () => LUCI.tardoPomeriggio, cielo: 2, peso: true } satisfies Partial<Regia>;
export const NOTTE = { fondale: "notteLuna", luce: () => LUCE_TORCE, cielo: 4, peso: true } satisfies Partial<Regia>;

// ---------------------------------------------------------------- la gente --
const PASSI = {
  giurato: (d: number) => passoZoccoli(d, FALCATA_GIURATO),
  stambecco: (d: number) => passoZoccoli(d, FALCATA_STAMBECCO),
  montanaro: (d: number) => passoZoccoli(d, FALCATA_MONTANARO),
  tasso: (d: number) => passoDi(d, FALCATA_TASSO),
  capocava: (d: number) => passoDi(d, FALCATA_TASSO),
  riccio: (d: number) => passoDi(d, FALCATA_RICCIO),
};
export type Gente = keyof typeof PASSI;
/** Tozzi: per andare si mettono a quattro zampe. */
const TOZZI: readonly Gente[] = ["tasso", "capocava", "riccio"];

/** Uno della fila: `d` la strada fatta (0 = fermo), `vivo` 0…1 quanto è pieno il passo. Va verso `verso`. */
export const uno = (i: Istante, chi: Gente, seme: number, x: number, y: number, d: number, vivo: number, posa: object = {}, altro: Partial<Attore> & { bocca?: string } = {}): Attore => {
  const verso = (altro.scala ?? 1) || 1;
  return sta(i, chi, seme, x, y, {
    yaw: 1.25, testaYaw: 1.1, seme, passo: PASSI[chi](d / verso + seme * 60), ampiezza: vivo,
    ...(TOZZI.includes(chi) ? { ritta: 1 - vivo, ...(chi === "riccio" && seme === 0 ? { capo: 1 } : {}) } : {}),
    ...posa,
  }, { bocca: "", ...altro });
};
