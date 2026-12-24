// Quello che le scene di ep09 (e di ep10) hanno in comune: i tempi, chi c'è, come si cammina.
//
// I TEMPI. Il copione ha una didascalia per ogni riga detta, coi tempi veri quando ci sono le voci: `tempi(EP09, "s04")`
// li dà alla scena, e tutto si aggancia lì, anche gli stacchi. `T.su(1, "Quattrino")` = quando arriva quella parola.
// Così, se una voce cambia, si riallinea da solo. `gira` mette insieme regia, peso e volti.

import type { PosaMercante } from "../../../cel/cast/mercante";
import type { PosaZoccoli } from "../../../cel/cast/montanaro/posa";
import { passoDi } from "../../../cel/cast/montanaro/posa";
import { cammina, fermo, incide } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import type { Attore, Battuta, Istante, PosaBase, Regia } from "../../../cel/motore/contratti";
import { clamp, lerp, ondeggia } from "../../../cel/motore/numeri";
import { type Recitazione, recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import type { Episodio } from "../../../motore/montaggio";
import { alPasso, va } from "../../ep03/cel/comune";

export { alPasso, va };

// ----------------------------------------------------------------- tempi --
export interface Tempi {
  ep: string;
  id: string;
  durata: number;
  battute: Battuta[];
  /** quando comincia e quando finisce la riga n */
  da(n: number): number;
  a(n: number): number;
  /** quando arriva una parola della riga n, più `dopo` secondi */
  su(n: number, parola: string, dopo?: number): number;
}
export function tempi(ep: Episodio, id: string): Tempi {
  const q = ep.inquadrature.find((x) => x.id === id);
  if (!q) throw new Error(`${ep.id} non ha la scena ${id}`);
  const battute = (q.didascalie ?? []).map((d) => ({ chi: [d.chi ?? "narratrice"].flat().join("+"), testo: d.testo, da: d.da, a: d.a }));
  return {
    ep: ep.id,
    id,
    durata: q.durata,
    battute,
    da: (n) => battute[n].da,
    a: (n) => battute[n].a,
    su: (n, parola, dopo = 0) => {
      const { testo, da, a } = battute[n];
      const k = testo.indexOf(parola);
      if (k < 0) throw new Error(`«${parola}» non c'è in «${testo}»`);
      return lerp(da, a, k / testo.length) + dopo;
    },
  };
}

/** La regia com'è, più il peso, le zampe sul terreno, i volti e i colori del film (se la scena non ne vuole altri). Le battute senza ripresa stanno dove dice il copione. */
export function gira(T: Tempi, regia: Omit<Regia, "luce"> & Partial<Pick<Regia, "luce">>, recitazione?: Recitazione): Regia {
  const piene = (i: Istante): Battuta[] => T.battute.map((b) => (i.battute.some((v) => v.testo === b.testo) ? i.battute.find((v) => v.testo === b.testo)! : b));
  const conTutte = recita(
    { peso: true, terreno: true, meteo: () => ({ vento: 0.3 }), fondale: fondaleFilm(T.ep, T.id), ...regia, luce: regia.luce ?? ((i) => luceFilm(T.ep, T.id, i.t / i.durata)) },
    recitazione,
  );
  return { ...conTutte, attori: (i) => conTutte.attori({ ...i, battute: piene(i) }) };
}

// --------------------------------------------------------------- chi c'è --
export const viva = (i: Istante, s: number) => ({ resp: Math.sin(i.mondo * 2 + s), testaRoll: ondeggia(i.mondo * 0.6, s) * 0.015, orecchie: [ondeggia(i.mondo, s) * 0.07, ondeggia(i.mondo * 1.1, s + 5) * 0.07] as [number, number] });

export const rocco = (i: Istante, x: number, y: number, posa: PosaRocco = {}, altro: Partial<Attore> = {}): Attore => ({
  chi: "rocco", x, y, appoggia: true, bordo: 0.95,
  posa: { ...fermo(i.mondo, posa.yaw ?? -0.85), bocca: i.bocca("rocco"), sorriso: 0.1, pup: 0.52, ...posa }, ...altro,
});
export const zara = (i: Istante, x: number, y: number, posa: PosaZara = {}, altro: Partial<Attore> = {}): Attore => ({
  chi: "zara", x, y, appoggia: true,
  posa: { ...viva(i, 7), yaw: 0.6, testaYaw: 0.55, pup: 0.5, bocca: i.bocca("zara"), sorriso: 0, ...posa }, ...altro,
});
/** Buoi, bufali, muli, il Mercante. `voce` è il nome con cui parla nel copione, se parla. */
export const bestia = (i: Istante, chi: string, x: number, y: number, posa: PosaZoccoli & PosaMercante & { cucciolo?: number; biscia?: number; giogo?: number; basto?: number } = {}, { voce, ...altro }: Partial<Attore> & { voce?: string } = {}): Attore => ({
  chi, x, y, appoggia: true,
  posa: { ...viva(i, (posa.seme ?? 0) + 2), yaw: 0.9, testaYaw: 0.85, pup: 0.5, sorriso: 0, bocca: voce ? i.bocca(voce) : 0, ...posa }, ...altro,
});
export const uccello = (i: Istante, chi: string, x: number, y: number, posa: PosaBase & Record<string, unknown> = {}, voce = chi): Attore => ({
  chi, x, y, appoggia: false, posa: { ...viva(i, 11), bocca: i.bocca(voce), pup: 0.5, ...posa },
});

// ------------------------------------------------------------------- moto --
/** La posa di chi ha gli zoccoli e cammina: `m` viene da `va`, `falcata` dal suo pupazzo. */
export const zoccoli = (m: { d: number; vivo: number }, yaw: number, falcata: number, scala = 1) => ({
  yaw, testaYaw: yaw * 0.95, passo: passoDi(m.d / (Math.abs(Math.sin(yaw)) * scala), falcata), ampiezza: m.vivo,
});
/** Chi ha gli zoccoli e si volta sul posto fa tre passetti, da `da` a `a`; finisce dove comincia il primo passo di `zoccoli`. */
export const siVolta = (t: number, da: number, a: number) => {
  const u = Math.min(1, Math.max(0, (t - da) / (a - da)));
  return { passo: (u - 1) * Math.PI * 6 + 0.001, ampiezza: 0.45 * Math.min(1, 3 * Math.sin(Math.PI * u)) };
};
/** Un passo che c'era già e non finisce: `v` px al secondo. */
export const sempre = (t: number, v: number) => ({ d: v * (t + 4), vivo: 1 });
/** Rocco che cammina da prima della scena e non si ferma: dove sta e la posa. Va di profilo (`verso` 1 = a destra), 160 px al secondo. */
export function marcia(t: number, durata: number, x: number, y: number, verso: 1 | -1 = 1): { x: number; y: number; scala: number; posa: PosaRocco } {
  const c = { da: -2, durata: durata + 9, passi: Math.round((durata + 9) * 2.1), yaw: 1.5 * verso };
  const [m, z] = [cammina(t, c), cammina(0, c)];
  return { x: x + (m.dx - z.dx) / z.scala, y: y + (m.dy - z.dy) / z.scala, scala: m.scala / z.scala, posa: { ...m.posa, testaYaw: 1.35 * verso, testaPitch: 0.16 + (m.posa.testaPitch ?? 0) } };
}
/**
 * La posa di `incide` a ogni istante. Quel conto è lungo, quindi si fa tre volte al secondo mentre la punta gira e
 * dodici quando si alza; in mezzo si sfuma. Le chiavi cadono sul momento in cui il segno si chiude.
 */
export function gestoCheIncide(c: Parameters<typeof incide>[1]): (t: number) => PosaRocco {
  const chiude = c.da + 1 + (c.durata ?? 4);
  const fatte = new Map<number, Record<string, unknown>>();
  const chiave = (t: number) => fatte.get(t) ?? fatte.set(t, incide(t, c).posa as Record<string, unknown>).get(t)!;
  return (t) => {
    const n = t < chiude ? 3 : 12;
    const u = (clamp(t, c.da - 0.25, chiude + 1.2) - chiude) * n;
    const k = Math.floor(u + 1e-9);
    const [a, b] = [chiave(chiude + k / n), chiave(chiude + (k + 1) / n)];
    return Object.fromEntries(Object.entries(a).map(([q, v]) => [q, typeof v === "number" && typeof b[q] === "number" ? lerp(v, b[q], u - k) : v])) as PosaRocco;
  };
}
