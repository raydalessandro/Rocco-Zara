// cartoni/cel/set/proietta.ts — da una regia nel mondo vero a una regia che il palco di oggi sa dipingere. Puro.
//
// Nella regia di partenza gli angoli (`yaw`, `testaYaw`) sono nel mondo; `x`, `y` degli attori sono il loro posto a
// terra (di lato, in profondità) e `quota` quanto stanno in alto. Ognuno ha il suo asse. Qui si guarda tutto dalla camera: ognuno va dove cade nel quadro, grande quanto è vicino, girato di quanto
// la camera gli ha girato attorno. La luce resta ferma nel mondo, quindi le ombre passano da un lato all'altro.

import type { Attore, Cosa, Istante, Luce, Occhio, PosaBase, Regia } from "../motore/contratti";
import { ossaZoccoli } from "../cast/montanaro/corpo";
import { razza as razzaBufalo } from "../cast/bufalo";
import { clamp, lerp } from "../motore/numeri";
import { scheletro as ossaRocco } from "../cast/rocco/scheletro";
import type { PosaRocco } from "../cast/rocco/posa";
import { scheletro as ossaZara } from "../cast/zara/scheletro";
import type { PosaZara } from "../cast/zara/posa";
import { type PosaMastino, corpoDi, razza as razzaMastino } from "../cast/mastino";
import { ossaTozzo } from "../cast/orso/corpo";
import { type Obiettivo, angolo, vista } from "./camera";
import { type Lume, arriva, tinge } from "./lume";

/** Una palla di corpo nel mondo: [x, altezza, z, raggio]. */
export type Palla = [number, number, number, number];
export interface Quadro3D {
  /** che luogo in volume (set/mondi.ts) */
  luogo: string;
  /** il fuoco, se c'è: allora la luce è la sua e il sole non fa ombre */
  lume?: Lume;
  o: Obiettivo;
  /** da dove viene il sole: verso dove sta, a terra, e quanto è lunga un'ombra per uno di altezza */
  sole: { giro: number; lunga: number; forza: number };
  /** i corpi, a catene di palle: servono per l'ombra a terra */
  corpi: { x: number; z: number; largo: number; catene: Palla[][] }[];
  /** quanto è sfocato quello che sta dietro (px) */
  sfoca: number;
  /** i massi su cui si può salire */
  massi: readonly Masso[];
  /** quali piante: quelle dietro alla figura n (dalla più lontana), e davanti alle altre */
  strato: number;
}
/** Un masso basso e piatto sopra, tondo da ogni parte. */
export interface Masso {
  x: number;
  z: number;
  /** quanto è largo sopra, a metà, e quanto è alto */
  r: number;
  h: number;
  seme: number;
}
/** Un attore sul set. */
export interface AttoreSet extends Attore {
  /** quanto è in alto da terra dove poggia */
  quota?: number;
  /** la zampa davanti con cui fa i gesti (1 la sua sinistra) */
  mano?: 1 | -1;
}

export const SCALA: Record<string, number> = { rocco: 1.65, zara: 1.5, bufalo: 3, mastino: 2.95 };
const LARGO: Record<string, number> = { rocco: 350, zara: 235, bufalo: 380, mastino: 400 };

/** Le catene di palle di un corpo, già nel mondo. */
function catene(a: AttoreSet, t: number): Palla[][] {
  const su = a.quota ?? 0;
  const s = SCALA[a.chi] * (a.scala ?? 1);
  const yaw = a.posa.yaw ?? 0;
  const [c, n] = [Math.cos(yaw), Math.sin(yaw)];
  const metti = ([x, y, z]: readonly number[], r: number): Palla => [a.x + (x * c + z * n) * s, su + Math.max(0, -y) * s, a.y + (-x * n + z * c) * s, r * s];
  if (a.chi === "rocco") {
    const S = ossaRocco({ x: 0, y: 0, s: 1, t }, a.posa as PosaRocco);
    const B = (y: number, z: number) => S.corpo.terra([0, y, z]);
    return [
      [metti(B(-250, -146), 118), metti(B(-236, -60), 128), metti(B(-248, 72), 116), metti(S.collo, 84), metti(S.cranio, 96)],
      [metti(S.cranio, 90), metti(S.testa.terra([0, 60, 110]), 52)],
      [metti(S.testa.terra([0, 30, 144]), 26), metti(S.testa.terra([27, -46, 169]), 5)],
      ...S.ossa.map((o) => [metti(o.spalla, 64), metti(o.ginocchio, 52), metti(o.caviglia, 47), metti(o.piede([0, -30, 14]), 56)]),
    ];
  }
  if (a.chi === "bufalo") return ossaZoccoli(a.posa, razzaBufalo(a.posa), t).map((L) => L.map((q) => metti(q, q[3])));
  if (a.chi === "mastino") return ossaTozzo(corpoDi(a.posa as PosaMastino), razzaMastino(0)).map((L) => L.map((q) => metti(q, q[3])));
  const S = ossaZara(a.posa as PosaZara, t);
  const m = (q: readonly number[]) => metti(q, q[3]);
  const testa = metti([S.nuca[0], S.nuca[1] - 50, S.nuca[2] + 18], 76);
  return [[...S.tronco.map(m), testa], S.coda.map(m), ...S.zampe.map((z) => [...z.giunti.map(m), m(z.punta)])];
}

/** La posa com'è vista dalla camera. Con `occhio` è la prospettiva vera; senza, quella di sempre. */
export function giraPosa<P extends PosaBase>(p: P, giro: number, occhio?: Occhio): P {
  const yaw = angolo((p.yaw ?? 0) - giro);
  const testaYaw = angolo((p.testaYaw ?? p.yaw ?? 0) - giro);
  if (occhio) return { ...p, yaw, testaYaw, occhio };
  // l'inclinazione della testa oggi è a schermo: vista di lato non si può fare, e si spegne
  return { ...p, yaw, testaYaw, testaRoll: (p.testaRoll ?? 0) * Math.cos(testaYaw) };
}

/** Il fuoco addosso a una figura larga da `da` ad `a` nel quadro: la parte voltata verso di lui è chiara, l'altra è notte. */
/** Chi ha il pelo nero: accanto al fuoco i suoi toni si accendono, o naso e bocca si perdono. Quanto, al massimo. */
const NERI: Record<string, readonly [number, number, number]> = { bufalo: [0.33, 0.28, 0.22] };
function alLume(chi: string, l: Lume, o: Obiettivo, x: number, z: number, da: number, a: number): Pick<Attore, "luce" | "lume"> {
  const [dx, dz] = [l.x - x, l.z - z];
  const d = Math.hypot(dx, dz) || 1;
  const [c, s] = [Math.cos(o.giro), Math.sin(o.giro)];
  /** quanto il fuoco le sta a destra, e quanto dalla nostra parte */
  const lato = (dx * c - dz * s) / d;
  const qua = (dx * s + dz * c) / d;
  const e = arriva(l, x, z);
  // un corpo tondo: a sinistra guarda a sinistra, in mezzo guarda noi
  const prende = [-80, -48, -16, 16, 48, 80].map((g) => (g * Math.PI) / 180).map((n) => e * clamp((lato * Math.sin(n) + qua * Math.cos(n) + 0.7) / 1.6));
  const rgb = (v: readonly number[]) => `rgb(${v.map((q) => Math.round(255 * clamp(q))).join(",")})`;
  const tinte = prende.map((q) => rgb(tinge(l, q)));
  const accende = NERI[chi] && prende.map((q) => rgb(NERI[chi].map((v) => v * (1 - Math.exp(-6 * q)))));
  return { luce: { lato, filo: { colore: l.filo, forza: clamp(e * 1.5) * lerp(1, 0.45, clamp(qua)) } }, lume: { da, a, tinte, ...(accende ? { accende } : {}) } };
}

export interface RegiaGiro extends Omit<Regia, "camera" | "luce" | "luogo" | "attori"> {
  attori(i: Istante): AttoreSet[];
  obiettivo(i: Istante): Obiettivo;
  massi?: readonly Masso[];
  /** il luogo in volume; se non c'è, il prato della prova */
  luogo?: string;
  lume?(i: Istante): Lume;
  luce(i: Istante): Luce;
  sole: Quadro3D["sole"];
  sfoca?(i: Istante): number;
}

/** Chi è alle spalle della camera, o ci sta contro, non si vede. La sua ombra a terra sì. */
const davantiA = (a: AttoreSet, d: number): boolean => d > LARGO[a.chi] + 120;

export function proietta({ obiettivo, sole, sfoca, massi = [], luogo = "giro_prova", lume, ...r }: RegiaGiro): Regia {
  const zoom = (o: Obiettivo) => o.lente / o.lontana;
  return {
    ...r,
    luogo,
    camera: (i) => ({ x: 960, y: 540, z: zoom(obiettivo(i)) }),
    luce(i) {
      const o = obiettivo(i);
      const L = r.luce(i);
      const a = angolo(sole.giro - o.giro);
      // il chiarore sta dove sta il sole: se è alle nostre spalle non si vede
      const davanti = clamp(-Math.cos(a) * 1.6);
      return {
        ...L,
        lato: Math.sin(a),
        alone: { ...L.alone, x: 960 + clamp(-Math.tan(a), -1.2, 1.2) * o.lente * (Math.cos(a) < 0 ? 1 : 0), forza: L.alone.forza * davanti },
        raggi: 0,
        polline: 0,
      };
    },
    attori(i) {
      const o = obiettivo(i);
      const V = vista(o);
      const Z = zoom(o);
      const fuoco = lume?.(i);
      const largo = (a: AttoreSet): [number, number] => {
        const X = catene(a, i.q).flat().map(([x, y, z, q]) => [V(x, y, z).x, q * V(x, y, z).k]);
        return [Math.min(...X.map(([x, q]) => x - q)), Math.max(...X.map(([x, q]) => x + q))];
      };
      return r
        .attori(i)
        .map((a) => ({ a, v: V(a.x, a.quota ?? 0, a.y) }))
        .filter(({ a, v }) => davantiA(a, v.d))
        .sort((p, q) => q.v.d - p.v.d)
        .map(({ a: intero, v }) => {
          const { quota = 0, mano = 1, ...a } = intero;
          const s = SCALA[a.chi] * (a.scala ?? 1);
          const occhio: Occhio = { lontana: v.d / s, alto: (o.alta - quota) / s, lato: -(v.x - 960) / v.k / s, mano };
          return { ...a, ...(fuoco ? alLume(a.chi, fuoco, o, a.x, a.y, ...largo(intero)) : {}), x: 960 + (v.x - 960) / Z, y: 540 + (v.y - 540) / Z, scala: ((a.scala ?? 1) * v.k) / Z, posa: giraPosa(a.posa, o.giro, occhio) };
        });
    },
    cose(i): Cosa[] {
      const o = obiettivo(i);
      const V = vista(o);
      const visti = r.attori(i).filter((a) => davantiA(a, V(a.x, 0, a.y).d)).length;
      const dati: Quadro3D = {
        luogo,
        lume: lume?.(i),
        o,
        sole,
        massi,
        strato: 0,
        sfoca: sfoca?.(i) ?? 0,
        // dalla più lontana, come le dipinge il palco
        corpi: r
          .attori(i)
          .sort((a, b) => V(b.x, 0, b.y).d - V(a.x, 0, a.y).d)
          .map((a) => ({ x: a.x, z: a.y, largo: LARGO[a.chi], catene: catene(a, i.q) })),
      };
      return [
        { tipo: "giro_dietro", piano: "dietro", dati },
        // quello che sta fra una figura e l'altra, e poi quello davanti a tutte
        ...dati.corpi.map((_, n): Cosa => ({ tipo: "giro_davanti", piano: "tra", dopo: Math.min(n, visti - 1), dati: { ...dati, strato: n + 1 } })),
        ...(r.cose?.(i) ?? []),
      ];
    },
  };
}
