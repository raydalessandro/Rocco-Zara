// cartoni/cel/prove/giro/proietta.ts — da una regia nel mondo vero a una regia che il palco di oggi sa dipingere. Puro.
//
// Nella regia di partenza gli angoli (`yaw`, `testaYaw`) sono nel mondo, e `x`, `y` degli attori sono il loro posto a
// terra. Qui si guarda tutto dalla camera: ognuno va dove cade nel quadro, grande quanto è vicino, girato di quanto
// la camera gli ha girato attorno. La luce resta ferma nel mondo, quindi le ombre passano da un lato all'altro.

import type { Attore, Cosa, Istante, Luce, PosaBase, Regia } from "../../motore/contratti";
import { clamp } from "../../motore/numeri";
import { scheletro as ossaRocco } from "../../cast/rocco/scheletro";
import type { PosaRocco } from "../../cast/rocco/posa";
import { scheletro as ossaZara } from "../../cast/zara/scheletro";
import type { PosaZara } from "../../cast/zara/posa";
import { type Obiettivo, angolo, vista } from "./camera";

/** Una palla di corpo nel mondo: [x, altezza, z, raggio]. */
export type Palla = [number, number, number, number];
export interface Quadro3D {
  o: Obiettivo;
  /** da dove viene il sole: verso dove sta, a terra, e quanto è lunga un'ombra per uno di altezza */
  sole: { giro: number; lunga: number; forza: number };
  /** i corpi, a catene di palle: servono per l'ombra a terra */
  corpi: { x: number; z: number; largo: number; catene: Palla[][] }[];
  /** quanto è sfocato quello che sta dietro (px) */
  sfoca: number;
}

const SCALA: Record<string, number> = { rocco: 1.65, zara: 1.5 };
const LARGO: Record<string, number> = { rocco: 350, zara: 235 };

/** Le catene di palle di un corpo, già nel mondo. */
function catene(a: Attore, t: number): Palla[][] {
  const s = SCALA[a.chi] * (a.scala ?? 1);
  const yaw = a.posa.yaw ?? 0;
  const [c, n] = [Math.cos(yaw), Math.sin(yaw)];
  const metti = ([x, y, z]: readonly number[], r: number): Palla => [a.x + (x * c + z * n) * s, Math.max(0, -y) * s, a.y + (-x * n + z * c) * s, r * s];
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
  const S = ossaZara(a.posa as PosaZara, t);
  const m = (q: readonly number[]) => metti(q, q[3]);
  const testa = metti([S.nuca[0], S.nuca[1] - 50, S.nuca[2] + 18], 76);
  return [[...S.tronco.map(m), testa], S.coda.map(m), ...S.zampe.map((z) => [...z.giunti.map(m), m(z.punta)])];
}

/** La posa com'è vista dalla camera. */
export function giraPosa<P extends PosaBase>(p: P, giro: number): P {
  const yaw = angolo((p.yaw ?? 0) - giro);
  const testaYaw = angolo((p.testaYaw ?? p.yaw ?? 0) - giro);
  // l'inclinazione della testa oggi è a schermo: vista di lato non si può fare, e si spegne
  return { ...p, yaw, testaYaw, testaRoll: (p.testaRoll ?? 0) * Math.cos(testaYaw) };
}

export interface RegiaGiro extends Omit<Regia, "camera" | "luce" | "luogo"> {
  obiettivo(i: Istante): Obiettivo;
  luce(i: Istante): Luce;
  sole: Quadro3D["sole"];
  sfoca?(i: Istante): number;
}

export function proietta({ obiettivo, sole, sfoca, ...r }: RegiaGiro): Regia {
  const zoom = (o: Obiettivo) => o.lente / o.lontana;
  return {
    ...r,
    luogo: "giro_prova",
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
      return r
        .attori(i)
        .map((a) => ({ a, v: V(a.x, 0, a.y) }))
        .sort((p, q) => q.v.d - p.v.d)
        .map(({ a, v }) => ({ ...a, x: 960 + (v.x - 960) / Z, y: 540 + (v.y - 540) / Z, scala: ((a.scala ?? 1) * v.k) / Z, posa: giraPosa(a.posa, o.giro) }));
    },
    cose(i): Cosa[] {
      const dati: Quadro3D = {
        o: obiettivo(i),
        sole,
        sfoca: sfoca?.(i) ?? 0,
        corpi: r.attori(i).map((a) => ({ x: a.x, z: a.y, largo: LARGO[a.chi], catene: catene(a, i.q) })),
      };
      return [
        { tipo: "giro_dietro", piano: "dietro", dati },
        { tipo: "giro_davanti", piano: "davanti", dati: { ...dati, corpi: dati.corpi.map(({ x, z, largo }) => ({ x, z, largo, catene: [] })) } },
        ...(r.cose?.(i) ?? []),
      ];
    },
  };
}
