// Il cerchio del valico (ep12 s04-s16): dove stanno, chi viene alla carica, il sole che scende e l'ombra che si allunga.

import { POSE } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { FALCATA_MASTINO, type PosaMastino } from "../../../cel/cast/mastino";
import { passoDi } from "../../../cel/cast/montanaro/posa";
import { CERCHIO } from "../../../cel/luoghi/valico";
import type { Attore, Istante, Luce } from "../../../cel/motore/contratti";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { luceFilm } from "../../../film/colori";
import { mastino } from "../../ep11/cel/comune";

export * from "../../ep11/cel/comune";

export const [RX, MX, Y] = [CERCHIO.rocco, CERCHIO.mastino, CERCHIO.y];
/** Dove si ferma alla spalla di Rocco, quando l'urto arriva. */
export const URTO_X = 4075;
/** Zara, ferma fuori dal cerchio. */
export const FUORI = { x: 2560, y: 1500 } as const;

/** Il Mastino del valico: la fronte sempre alta. `yaw` negativo guarda Rocco. */
export const lui = (i: Istante, x: number, y: number, posa: PosaMastino = {}, altro: Partial<Attore> = {}): Attore =>
  mastino(i, x, y, { seme: 0, yaw: -1.1, testaYaw: -1.02, testaPitch: 0.02, ...posa }, altro);

/** Una posa di Rocco girata dall'altra parte: qui guarda sempre a destra. */
export const verso = (p: PosaRocco): PosaRocco => ({
  ...p,
  yaw: -(p.yaw ?? 0),
  testaYaw: -(p.testaYaw ?? 0),
  testaRoll: -(p.testaRoll ?? 0),
  gx: -(p.gx ?? 0),
  ...(p.orecchie ? { orecchie: [p.orecchie[1], p.orecchie[0]] as [number, number] } : {}),
});
export const ASPETTA = verso(POSE.aspetta);
export const AL_CIELO = verso(POSE.cornoAlCielo);

/** La carica: parte piano, e arriva tutta insieme. Da `x0` a `x1`, fra `da` e `urto`. */
export function carica(t: number, { da, urto, x0 = MX + 950, x1 = URTO_X }: { da: number; urto: number; x0?: number; x1?: number }): { x: number; posa: PosaMastino; u: number } {
  const u = clamp((t - da) / (urto - da));
  const d = Math.pow(u, 1.55) * (x0 - x1);
  return { x: x0 - d, u, posa: { carica: rampa(t, da - 0.9, da - 0.1), passo: u > 0 && u < 1 ? passoDi(d, FALCATA_MASTINO * 0.85) : 0, ampiezza: clamp(u * 6), rabbia: 0.5 } };
}
/** Il bianco dell'urto: copre tutto e poi si apre piano. */
export const bianco = (t: number, da: number, tiene: number, apre: number, forza = 0.96) => ({
  colore: "#f4f7fb", forza: forza * rampa(t, da - 0.05, da + 0.12) * (1 - rampa(t, da + tiene, da + tiene + apre)),
});

/** La luce del blocco, col sole alle spalle di Rocco: la sua ombra va verso il Mastino, più lunga di scena in scena. */
export const sole = (scena: string, i: Istante, lunga: number): Luce => {
  const L = luceFilm("ep12", scena, i.t / i.durata);
  return { ...L, lato: -1, alone: { ...L.alone, x: Math.min(L.alone.x, 1920 - L.alone.x) }, portata: { lunga, forza: lerp(0.4, 0.62, clamp(lunga / 2.4)), morbida: 0.35 } };
};
