// Quello che le scene di ep05 (e di ep06) hanno in comune: come sta ognuno quando nessuno fa niente, dove ha la testa,
// come si va da fermi a fermi, le luci di Forterocca. Le ciglia, gli sguardi e il fiato li aggiunge `recita`.
//
// I gesti si agganciano alle battute (`quando`), come in ep01. Di fissi ci sono solo gli stacchi (`tagli`).

import type { PosaBiscia } from "../../../cel/cast/biscia";
import { inTondo } from "../../../cel/cast/artiglio/posa";
import { battito } from "../../../cel/cast/cecca/ali";
import type { PosaCecca } from "../../../cel/cast/cecca/posa";
import type { PosaFagotto } from "../../../cel/cast/fagotto";
import type { PosaGiurato } from "../../../cel/cast/giurato";
import { passoFelino } from "../../../cel/cast/leonessa/posa";
import type { PosaLeonessa } from "../../../cel/cast/leonessa";
import type { PosaOrso } from "../../../cel/cast/orso";
import type { PosaRiccio } from "../../../cel/cast/riccio";
import { type Cammino, cammina, fermo } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaSorcio } from "../../../cel/cast/sorcio";
import type { PosaTasso } from "../../../cel/cast/tasso";
import { type PosaZara, passoZara } from "../../../cel/cast/zara/posa";
import { type Scelte, type Testa, quadro } from "../../../cel/inquadrature";
import { testaDi } from "../../../cel/inquadrature/teste";
import { MOLO } from "../../../cel/luoghi/conca_molo";
import type { Attore, Battuta, Istante, Luce } from "../../../cel/motore/contratti";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { clamp, liscio, ondeggia } from "../../../cel/motore/numeri";
import { quando } from "../../ep01/cel/incontro";

export { quando };

/** Dove poggia Rocco sul molo: le assi sono profonde 86 px, e più in basso di così le zampe davanti cadono fuori dal bordo. */
export const SUL_MOLO = MOLO.piedi - 18;

// ------------------------------------------------------------------- luci --
/** Il mattino nella valle: fresco, con la foschia. */
export const MATTINO: Luce = mescolaLuce(LUCI.albaLavata, LUCI.giorno, 0.55);
/** Il pomeriggio dopo il guaio: il sole si abbassa. */
export const POMERIGGIO: Luce = mescolaLuce(LUCI.giorno, LUCI.tardoPomeriggio, 0.7);
/** La sera del molo: l'ultimo oro, il blu che arriva. */
export const SERA: Luce = mescolaLuce(LUCI.tramonto, LUCI.notteLuna, 0.35);

// --------------------------------------------------------------- chi c'è --
/** Il respiro e le orecchie di chi sta fermo, ognuno a tempo suo. */
const vivo = (i: Istante, s: number) => ({
  resp: Math.sin(i.mondo * (1.8 + (s % 5) * 0.12) + s),
  testaRoll: ondeggia(i.mondo * 0.6, s) * 0.02,
  orecchie: [ondeggia(i.mondo, s) * 0.07, ondeggia(i.mondo * 1.1, s + 5) * 0.07] as [number, number],
});
type Altro = Partial<Attore>;
const chi = <P extends object>(nome: string, s: number, base: P, voce = nome) => (i: Istante, x: number, y: number, posa: P = {} as P, altro: Altro = {}): Attore => ({
  chi: nome, x, y, posa: { ...vivo(i, s + ((posa as { seme?: number }).seme ?? 0) * 1.7), bocca: i.bocca(voce), ...base, ...posa }, ...altro,
});
export const zara = chi<PosaZara>("zara", 7, { yaw: 0.6, testaYaw: 0.55, pup: 0.5, sorriso: 0 });
export const leonessa = chi<PosaLeonessa>("leonessa", 2, { yaw: 0.6, testaYaw: 0.5, testaPitch: -0.02, sorriso: 0 });
export const tasso = chi<PosaTasso>("tasso", 4, { yaw: -0.4 });
/** L'orso di guardia: nel copione è «giurato». */
export const orso = chi<PosaOrso>("orso", 1, { yaw: -0.4, fascia: 1 }, "giurato");
export const riccio = chi<PosaRiccio>("riccio", 5, { yaw: -0.4 }, "nessuno");
/** Il riccio che comanda le corde. */
export const capocorda = chi<PosaRiccio>("riccio", 9, { capo: 1, yaw: -0.4 });
export const sorcio = chi<PosaSorcio>("sorcio", 8, { yaw: -0.4 });
export const fagotto = chi<PosaFagotto>("fagotto", 3, { yaw: -0.4 });
export const cecca = chi<PosaCecca>("cecca", 6, { yaw: -0.4 });
export const biscia = chi<PosaBiscia>("biscia", 6, { yaw: -0.4 });
/** Un capriolo: la gente della Conca e dell'Orlo. Quello che parla in ep06 è «giurati». */
export const capriolo = chi<PosaGiurato>("giurato", 3, { yaw: -0.5 }, "giurati");
export const muto = chi<PosaGiurato>("giurato", 3, { yaw: -0.5 }, "nessuno");
export const rocco = (i: Istante, x: number, y: number, posa: PosaRocco = {}, altro: Altro = {}): Attore => ({
  chi: "rocco", x, y, posa: { ...fermo(i.mondo, posa.yaw), bocca: i.bocca("rocco"), sorriso: 0.15, pup: 0.52, ...posa }, bordo: 0.95, ...altro,
});
/** Rocco che cammina: la strada e la scala vengono dal passo, così le zampe non scivolano. */
export function roccoVa(i: Istante, x: number, y: number, m: Cammino, posa: PosaRocco = {}, altro: Altro = {}): Attore {
  const k = cammina(i.t, m);
  return rocco(i, x + k.dx, y + k.dy, { ...posa, ...k.posa, testaYaw: m.yaw * 0.9 + (posa.testaYaw ?? 0), testaPitch: 0.13 + (posa.testaPitch ?? 0) + k.posa.testaPitch! }, { scala: k.scala, ...altro });
}
/** I gracchi che girano in alto, larghi e piccoli. */
export const gracchi = (i: Istante, x: number, y: number, n = 3, r = 460, scala = 0.7): Attore[] =>
  Array.from({ length: n }, (_, k) => {
    const g = inTondo(i.mondo * 0.05 + k / n + (k % 2) * 0.07, r * (1 - k * 0.12), 0.16);
    return { chi: "gracchio", x: x + g.x, y: y + g.y - k * 46, scala, posa: { ...g.posa, colpo: k % 2 ? battito(i.mondo * 2 + k) : 0.22 } as Attore["posa"], appoggia: false };
  });

// ------------------------------------------------------------------ teste --
const TESTE: Record<string, Testa> = {
  leonessa: { x: -26, y: -550, h: 236 }, orso: { x: -70, y: -600, h: 300 }, tasso: { x: -10, y: -279, h: 170 }, riccio: { x: 0, y: -189, h: 130 },
  sorcio: { x: 0, y: -172, h: 125 }, fagotto: { x: 0, y: -165, h: 130 }, cecca: { x: 0, y: -185, h: 110 }, biscia: { x: 10, y: -140, h: 70 }, giurato: { x: -20, y: -378, h: 125 },
};
/** Dov'è la testa di qualcuno che poggia in (x, y): rocco e zara dalla grammatica, gli altri misurati sul foglio. */
export const testa = (nome: string, x: number, y: number, { dx = 0, dy = 0 } = {}): Testa => {
  if (nome === "rocco" || nome === "zara") return testaDi(nome, x, y, { dx, dy });
  const a = TESTE[nome];
  return { x: x + a.x + dx, y: y + a.y + dy, h: a.h };
};
export { quadro };
export type { Scelte };

// ------------------------------------------------------------------- moto --
/** Da fermo a fermo: quanta strada ha fatto a t, e quanto è pieno il passo. */
export function va(t: number, da: number, durata: number, strada: number): { d: number; vivo: number } {
  const r = Math.min(0.6, durata / 3);
  const v = clamp(t - da, 0, durata);
  const a = Math.min(v, r);
  const f = Math.max(0, v - (durata - r));
  const s = (a * a) / (2 * r) + Math.max(0, Math.min(v, durata - r) - r) + (f - (f * f) / (2 * r));
  return { d: (s / (durata - r)) * strada, vivo: liscio(clamp(Math.min(t - da, da + durata - t) / r)) };
}
type Moto = { d: number; vivo: number };
/** Zara che cammina; `yaw` positivo va a destra. */
export const alPasso = (m: Moto, yaw: number, leggero = 0) => ({ inPiedi: 1, yaw, testaYaw: yaw * 0.9, passo: passoZara(Math.abs(m.d) / Math.abs(Math.sin(yaw)), 0, leggero) + 0.001, ampiezza: m.vivo });
/** La Leonessa che cammina. */
export const daLeonessa = (m: Moto, yaw: number) => ({ inPiedi: 1, yaw, testaYaw: yaw * 0.9, passo: passoFelino("leonessa", Math.abs(m.d) / Math.abs(Math.sin(yaw))) + 0.001, ampiezza: m.vivo });
/** Un tozzo o uno con gli zoccoli: `falcata` sta accanto a ogni pupazzo. */
export const aPasso = (m: Moto, yaw: number, falcata: number) => ({ yaw, passo: (Math.abs(m.d) / Math.abs(Math.sin(yaw)) / falcata) * Math.PI * 2 + 0.001, ampiezza: m.vivo });

/** La battuta che contiene queste parole (gli indici cambiano se una ripresa si divide). */
export function detta(i: Istante, parole: string): Battuta {
  const b = i.battute.find((q) => q.testo.includes(parole));
  if (!b) throw new Error(`nessuna battuta dice «${parole}»`);
  return b;
}
/** Il secondo in cui arriva una parola, cercata in tutte le battute. */
export const alla = (i: Istante, parola: string): number => quando(detta(i, parola), parola);
