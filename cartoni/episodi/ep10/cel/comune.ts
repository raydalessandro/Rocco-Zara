// Le scene di ep10: Zolla, le guardie, il cerchio visto dall'alto. I tempi, la regia e chi cammina stanno in ep09/cel/comune.ts.
import type { Attore, Cosa, Istante, PosaBase } from "../../../cel/motore/contratti";
import type { PosaZolla } from "../../../cel/cast/zolla";
import type { DatiZampeAlto } from "../../../cel/inserti/zampe_alto";

import { viva } from "../../ep09/cel/comune";
export { alPasso, bestia, gira, marcia, rocco, sempre, tempi, uccello, va, zara, zoccoli } from "../../ep09/cel/comune";

/** Dove sta ferma Zolla nel mercato vecchio, e chi le va davanti. */
export const POSTI = { zolla: 3150, rocco: 1830, zara: 1290, y: 1360 } as const;
export const zolla = (i: Istante, x: number, y: number, posa: PosaZolla & { chiuso?: number } = {}, altro: Partial<Attore> = {}): Attore => ({
  chi: "zolla", x, y, appoggia: true,
  posa: { ...viva(i, 17), yaw: -0.95, testaYaw: -0.85, testaPitch: 0.12, pup: 0.5, sorriso: 0, resp: Math.sin(i.t * 1.1), bocca: i.bocca("elefantessa"), ...posa }, ...altro,
});
/** I mastini di guardia: `seme` è chi è. */
export const guardia = (i: Istante, x: number, y: number, seme: number, posa: PosaBase & Record<string, unknown> = {}, altro: Partial<Attore> & { voce?: string } = {}): Attore => {
  const { voce, ...resto } = altro;
  return { chi: "mastino", x, y, appoggia: true, posa: { ...viva(i, 20 + seme), yaw: 0.9, testaYaw: 0.8, seme, pup: 0.45, bocca: voce ? i.bocca(voce) : 0, ...posa } as Attore["posa"], ...resto };
};
export const zampa = (dati: DatiZampeAlto): Cosa => ({ tipo: "zampe_alto", dati });
