// La fila che sale alle Pietre: sempre gli stessi, nello stesso ordine, dietro al Montanaro. Chi guarda li riconosce.
import { cammina } from "../../../cel/cast/rocco/moto";
import { passoFelino } from "../../../cel/cast/leonessa/posa";
import { passoZara } from "../../../cel/cast/zara/posa";
import { luogo as salita } from "../../../cel/luoghi/salita_pietre";
import type { Attore, Istante } from "../../../cel/motore/contratti";
import { type Gente, rocco, sta, uno, zara } from "./comune";

/** Quanto sta dietro al primo, in pixel a scala 1. */
const ORDINE: readonly { chi: Gente | "leonessa" | "zara" | "rocco"; seme: number; dietro: number }[] = [
  { chi: "montanaro", seme: 1, dietro: 0 },
  { chi: "leonessa", seme: 1, dietro: 560 },
  { chi: "giurato", seme: 1, dietro: 960 },
  { chi: "zara", seme: 7, dietro: 1270 },
  { chi: "rocco", seme: 0, dietro: 2060 },
  { chi: "capocava", seme: 1, dietro: 2570 },
  { chi: "riccio", seme: 0, dietro: 2800 },
  { chi: "stambecco", seme: 3, dietro: 3140 },
  { chi: "giurato", seme: 4, dietro: 3530 },
  { chi: "tasso", seme: 1, dietro: 3840 },
];
/**
 * La fila con in testa il Montanaro a `x`; `strada` è quanta ne ha fatta a questa scala, `vivo` quanto è pieno il passo.
 * `terra`: la quota del cammino.
 */
export function fila(i: Istante, x: number, _velocita: number, o: { scala: number; strada?: number; vivo?: number; posa?: (n: number) => object; terra?: (x: number) => number }): Attore[] {
  const { scala: s, strada = _velocita * i.t, vivo = 1, posa = () => ({}), terra = (q) => salita.terra?.(q) ?? 1300 } = o;
  const d = strada / s;
  return ORDINE.map((q, n): Attore => {
    const X = x - q.dietro * s;
    const y = terra(X) + 12;
    const altro = { scala: s, bocca: "" };
    if (q.chi === "leonessa") return sta(i, "leonessa", 1, X, y, { yaw: 1.25, testaYaw: 1.1, inPiedi: 1, passo: passoFelino("leonessa", d), ampiezza: vivo, ...posa(n) }, altro);
    if (q.chi === "zara") return zara(i, X, y, { yaw: 1.25, testaYaw: 1.1, inPiedi: 1, passo: passoZara(d / Math.sin(1.25)) + 0.001, ampiezza: vivo, coda: 0.3, ...posa(n) }, { scala: s });
    if (q.chi === "rocco") return rocco(i, X, y, { yaw: 1.25, testaYaw: 1.1, passo: passoRocco(d), ...posa(n) }, { scala: s });
    return uno(i, q.chi, q.seme, X, y, d * s, vivo, posa(n), { scala: s });
  });
}
/** La fase del suo passo dopo `d` pixel di strada: la falcata la dà `cammina`. */
const CICLO = Math.abs(cammina(100, { da: 0, durata: 4, passi: 4, yaw: Math.PI / 2 - 1e-6 }).dx);
export const passoRocco = (d: number): number => (d / CICLO) * Math.PI * 2 + 0.001;
