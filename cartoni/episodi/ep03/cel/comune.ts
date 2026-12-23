// Quello che le scene di ep03 hanno in comune: come stanno Zara, Cervara e Rocco quando ascoltano, come si va di
// sasso in sasso, come si cammina da fermi a fermi.
//
// I gesti si agganciano alle battute (`quando`), come in ep01. Di fissi ci sono solo gli stacchi (`tagli`).

import type { PosaLince } from "../../../cel/cast/lince/posa";
import { fermo } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { type PosaZara, passoZara } from "../../../cel/cast/zara/posa";
import { posaSalto } from "../../../cel/cast/zara/salto";
import type { Luce, Attore, Istante } from "../../../cel/motore/contratti";
import { TAU, clamp, lerp, liscio, ondeggia, rampa } from "../../../cel/motore/numeri";
import { type InSalto, salta } from "../../../cel/motore/salto";
import { ciglia, quando } from "../../ep01/cel/incontro";

export { quando };

// --------------------------------------------------------------- chi c'è --
/** Le ciglia da sole: una ogni tre o quattro secondi, ognuno coi suoi momenti (mai quando attacca a parlare). */
const battiti = (seme: number) => Array.from({ length: 12 }, (_, k) => 1.1 + ((seme * 1.37) % 2.4) + k * 3.6 + ((k * seme) % 3) * 0.35);
const viva = (i: Istante, chi: string, s: number) => ({
  resp: Math.sin(i.mondo * 2.1 + s),
  testaRoll: ondeggia(i.mondo * 0.6, s) * 0.02,
  orecchie: [ondeggia(i.mondo, s) * 0.07, ondeggia(i.mondo * 1.1, s + 5) * 0.07] as [number, number],
  chiuso: Math.max(0.04, ciglia(i, chi, battiti(s))),
  bocca: i.bocca(chi),
});

export const zara = (i: Istante, x: number, y: number, posa: PosaZara, altro: Partial<Attore> = {}): Attore => ({
  chi: "zara", x, y, posa: { ...viva(i, "zara", 7), yaw: 0.6, testaYaw: 0.55, pup: 0.5, sorriso: 0, ...posa }, ...altro,
});
/** Cervara: dritta, i ciuffi perfetti, il mento un filo alto. */
export const cervara = (i: Istante, x: number, y: number, posa: PosaLince, altro: Partial<Attore> = {}): Attore => ({
  chi: "cervara", x, y, posa: { ...viva(i, "cervara", 3), yaw: -0.6, testaYaw: -0.5, testaPitch: -0.04, pup: 0.48, sorriso: 0.1, ciuffi: [0, 0], ...posa }, ...altro,
});
export const lince = (i: Istante, seme: number, x: number, y: number, posa: PosaLince = {}, altro: Partial<Attore> = {}): Attore => ({
  chi: "lince", x, y, posa: { ...viva(i, `lince${seme}`, seme), seme, yaw: 0.5, testaYaw: 0.5, pup: 0.5, sorriso: 0.2, ...posa }, ...altro,
});
export const rocco = (i: Istante, x: number, y: number, posa: PosaRocco, altro: Partial<Attore> = {}): Attore => ({
  chi: "rocco", x, y, posa: { ...fermo(i.mondo), chiuso: Math.max(0.05, ciglia(i, "rocco", battiti(5))), bocca: i.bocca("rocco"), sorriso: 0.2, pup: 0.52, ...posa }, bordo: 0.95, ...altro,
});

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
/** La posa di un gatto che cammina (Zara, Cervara, le linci). `yaw` positivo va a destra; `d` può essere negativa, le zampe vanno sempre avanti. */
export const alPasso = (m: { d: number; vivo: number }, yaw: number, leggero = 0) => ({
  inPiedi: 1, yaw, testaYaw: yaw * 0.9, passo: passoZara(Math.abs(m.d / Math.sin(yaw)), 0, leggero) + 0.001, ampiezza: m.vivo,
});

type Punto = { x: number; y: number };
/** Dov'è chi salta, con la posa da stendere sulla sua; in volo non pesa (`appoggia`). */
export interface Balzo extends Punto {
  posa: PosaZara;
  fermo: boolean;
  appoggia?: false;
}
/** La gravità per cui un salto alto `alto` dura `aria` secondi. */
const gravita = (da: Punto, a: Punto, alto: number, aria: number): number => {
  const cima = Math.min(da.y, a.y) - alto;
  return ((Math.sqrt(2 * (da.y - cima)) + Math.sqrt(2 * (a.y - cima))) / aria) ** 2;
};
/** La posa di Zara che salta, con lo stacco e la coda più dolci: qui i salti sono uno dietro l'altro. */
const inSalto = (s: InSalto, yaw: number): PosaZara => {
  const su = Math.sin(Math.PI * s.u) ** 2;
  const p = posaSalto(s, yaw);
  return { ...p, coda: 0.35 + 0.2 * su, testaPitch: 0.12 * s.carica + 0.1 * s.assorbe - 0.08 * su, orecchie: [0.4 * su, 0.4 * su], ...(s.toccato <= 0 ? { ampiezza: rampa(s.u, 0, 0.3) } : {}) };
};
/** Mescola due pose dello stesso salto, campo per campo. */
const mescola = (p: PosaZara, q: PosaZara, k: number): PosaZara => {
  const v = (x: unknown, y: unknown): unknown => (Array.isArray(x) && Array.isArray(y) ? x.map((n, i) => lerp(n, y[i], k)) : lerp((x as number) ?? 0, (y as number) ?? 0, k));
  return Object.fromEntries(Object.keys({ ...p, ...q }).map((c) => [c, v(p[c as keyof PosaZara], q[c as keyof PosaZara])]));
};
/**
 * Di sasso in sasso, senza fretta: `aria` secondi di volo, `sosta` sulla pietra (dove prima assorbe e poi si carica).
 * `morbido`: quanto si vede il peso (1 = tutto; meno, per chi non fa rumore). Il primo stacco è a `da`. Prima e dopo sta fermo.
 */
export function balza(t: number, punti: readonly Punto[], da: number, aria: number, sosta: number, alto: number, yaw: number, morbido = 0.65): Balzo {
  const n = punti.length - 1;
  const uno = (k: number) => {
    const s = salta(t, { stacco: da + k * (aria + sosta), da: punti[k], a: punti[k + 1], alto, gravita: gravita(punti[k], punti[k + 1], alto, aria), carica: Math.min(0.36, sosta * 0.6), assorbe: Math.min(0.6, sosta * 0.9) });
    return { ...s, assorbe: s.assorbe * morbido };
  };
  const k = clamp(Math.floor((t - da) / (aria + sosta)), 0, n - 1);
  const s = uno(k);
  const fermo = t < da - 0.4 || t > da + n * (aria + sosta) + 0.2;
  const posa = inSalto(s, yaw);
  // tra un atterraggio e lo stacco dopo, una posa entra nell'altra
  const w = k < n - 1 ? rampa(s.toccato, sosta * 0.25, sosta * 0.75) : 0;
  const poi = w > 0 ? inSalto(uno(k + 1), yaw) : posa;
  return { x: lerp(s.x, lerp(punti[k].x, punti[k + 1].x, liscio(s.u)), 0.25), y: s.y, posa: mescola(posa, { ...poi, passo: (poi.passo ?? 0) + (w > 0 ? TAU : 0) }, w), fermo, ...(s.inAria ? { appoggia: false as const } : {}) };
}
/** Di corsa sui sassi: non si ferma mai, il corpo scorre sopra le zampe che toccano. Un ciclo di galoppo per sasso. */
export function galoppa(t: number, punti: readonly Punto[], da: number, aria: number, tocco: number, alto: number, yaw: number): Balzo {
  const n = punti.length - 1;
  const k = clamp(Math.floor((t - da) / (aria + tocco)), 0, n - 1);
  const [a, b] = [punti[k], punti[k + 1]];
  // quanta strada fa mentre tocca: mezza prima del centro del sasso, mezza dopo
  const scorre = (d: number) => (d * tocco) / (aria + tocco) / 2;
  const parte = a.x + (k ? scorre(b.x - a.x) : 0);
  const arriva = b.x - (k < n - 1 ? scorre(b.x - a.x) : SCIVOLA);
  const s = salta(t, { stacco: da + k * (aria + tocco), da: { x: parte, y: a.y }, a: { x: arriva, y: b.y }, alto, gravita: gravita(a, b, alto, aria), assorbe: 0.7 });
  const base = { yaw, testaYaw: yaw * 0.88, corsa: 1 };
  const passo = (k + lerp(0.42, 1.3, lerp(s.u, liscio(s.u), 0.4))) * TAU;
  if (k === n - 1 && s.toccato > 0) {
    // l'ultimo: punta le zampe, scivola un poco e assorbe
    const v0 = (arriva - parte) / aria;
    return { x: arriva + SCIVOLA * (1 - Math.exp((-v0 * s.toccato) / SCIVOLA)), y: b.y, posa: { ...inSalto(s, yaw), ...base, passo }, fermo: false };
  }
  if (s.toccato <= 0) return { x: s.x, y: s.y, posa: { ...inSalto(s, yaw), ...base, passo, ampiezza: k ? 1 : rampa(s.u, 0, 0.6) }, fermo: s.u === 0, ...(s.inAria ? { appoggia: false as const } : {}) };
  const u = clamp(s.toccato / tocco);
  const giu = Math.sin(Math.PI * u);
  return { x: lerp(arriva, b.x + scorre(punti[k + 2].x - b.x), u), y: b.y, posa: { ...base, passo: (k + lerp(1.3, 1.42, u)) * TAU, ampiezza: 1, inPiedi: 1 - 0.2 * giu, acquattata: 0.2 * giu, schiaccia: 0.2 * giu, coda: 0.35 }, fermo: false };
}
/** Quanto scivola chi si ferma da una corsa. */
const SCIVOLA = 170;

/** Su un molo o su un masso il terreno finisce presto: l'ombra resta sotto la figura, se no cade nell'aria sopra l'acqua. */
export const soloSotto = (l: Luce): Luce => ({ ...l, portata: { lunga: 0.1, forza: 0.6 * (l.portata?.forza ?? 0.4), morbida: l.portata?.morbida ?? 0.5 } });
