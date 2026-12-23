// L'erba che si muove. È fatta dello stesso colore del prato dipinto sotto di lei (la
// base del filo ci sfuma dentro), sta dietro e davanti alle zampe secondo dove è
// piantata, si corica nel vento e si schiaccia sotto chi ci cammina.

import type { Fotogramma, Penna } from "../../../motore/contratti";
import { TAU, clamp, dado, lerp, liscio, mix, rgba } from "../../../motore/numeri";
import type { ColorePrato, Quota } from "./natura";
import { piega, raffica, tempoAria } from "./vento";

export interface Campo {
  da: number;
  a: number;
  alto: Quota;
  /** fin dove arriva, in y */
  fondo: number;
  colore: ColorePrato;
  /** ciuffi ogni 100×100 px */
  fitto: number;
  /** altezza dei fili: in cima al pendio e in fondo */
  h: readonly [number, number];
  /** quanti ciuffi hanno un fiore, e di che colori */
  fiori?: { quanti: number; colori: readonly string[] };
  /** il colore delle punte */
  punta?: string;
  seme: number;
  /** dove l'erba non cresce */
  libero?(x: number, y: number): boolean;
}

interface Filo {
  x: number;
  y: number;
  h: number;
  w: number;
  a: number;
  fase: number;
  base: string;
  base0: string;
  punta: string;
  viva: string;
  fiore: string | null;
}

export function semina(K: Campo): Filo[] {
  const r = dado(K.seme);
  const L: Filo[] = [];
  const H = K.fondo - K.alto((K.da + K.a) / 2);
  const n = (((K.a - K.da) * H) / 1e4) * K.fitto;
  for (let i = 0; i < n; i++) {
    const x = K.da + r() * (K.a - K.da);
    const cima = K.alto(x);
    const v = Math.pow(r(), 1.15);
    const y = cima + 6 + v * (K.fondo - cima);
    if (K.libero?.(x, y)) continue;
    const h = (K.h[0] + (K.h[1] - K.h[0]) * v) * (0.7 + r() * 0.6);
    const col = K.colore(x, y, clamp((y - cima) / 520));
    const chiaro = r();
    const fiore = K.fiori && r() < K.fiori.quanti ? K.fiori.colori[(r() * K.fiori.colori.length) | 0] : null;
    const fili = 5 + ((r() * 4) | 0);
    for (let j = 0; j < fili; j++) {
      const punta = mix(col, chiaro > 0.45 ? (K.punta ?? "#f2e79a") : "#2f4f2e", chiaro > 0.45 ? 0.18 + r() * 0.3 : r() * 0.3);
      L.push({
        x: x + (r() - 0.5) * h * 0.75,
        y: y + r() * 3,
        h: h * (0.55 + r() * 0.55),
        w: 2 + h * 0.055 + r() * 1.2,
        a: (j / (fili - 1) - 0.5) * 0.8 + (r() - 0.5) * 0.3,
        fase: r() * TAU,
        base: rgba(col, 0.9),
        base0: rgba(col, 0),
        punta,
        viva: mix(punta, K.punta ?? "#fff3b0", 0.42),
        fiore: fiore && j === 1 ? fiore : null,
      });
    }
  }
  return L.sort((p, q) => p.y - q.y);
}

/** Quanto è largo il passo di ognuno, nell'erba. */
const PIEDE: Record<string, number> = { rocco: 330, zara: 170 };

/** Il ramo per terra: da dove a dove arriva, attorno al suo punto (x, y). */
const RAMO = { x: 1835, y: 1258, da: -225, a: 205 };

/** Disegna i fili che stanno dietro (o davanti) a chi è in scena. */
export function erba({ c }: Penna, f: Fotogramma, L: readonly Filo[], dove: "dietro" | "davanti"): void {
  const t = tempoAria(f);
  const { vento, verso } = f.meteo;
  const hw = 960 / f.camera.z + 90;
  const y0 = f.camera.y - 540 / f.camera.z - 20;
  const y1 = f.camera.y + 540 / f.camera.z + 150;
  // col peso si sa dov'è ogni zampa, e l'erba si corica solo lì; senza, attorno a tutto il corpo
  const zampe = f.peso?.figure.flatMap((p) => p.appoggi ?? []);
  const chi = zampe
    ? zampe.map((q) => ({ x: q.x, y: q.y, r: q.r * 1.7, alta: 0.42, giu: 0.62 * q.carico }))
    : f.attori.map((a) => ({ x: a.x, y: a.y, r: (PIEDE[a.chi] ?? 80) * (a.scala ?? 1), alta: 0.2, giu: 0.42 }));
  // un ramo posato davanti ai piedi ha schiacciato l'erba che gli starebbe sopra: si deve vedere se è intero
  const rami = dove === "davanti" ? f.cose.filter((q) => q.tipo === "ramo").map((q) => ({ ...RAMO, ...(q.dati as { x?: number; y?: number }) })) : [];
  // la linea dei piedi: chi è piantato più in basso sta davanti
  const piedi = f.attori.length ? Math.max(...f.attori.map((a) => a.y)) + 4 : 1e9;
  // ma accanto a una zampa conta la sua: un filo nato dietro di lei non le passa davanti
  const linea = (e: Filo) => {
    if (!zampe) return piedi;
    let y = -1e9;
    for (const q of zampe) if (Math.abs(e.x - q.x) < q.r * 1.3) y = Math.max(y, q.y + 2);
    return y > -1e9 ? y : piedi;
  };
  for (const e of L) {
    if (e.y > linea(e) !== (dove === "davanti")) continue;
    if (e.x < f.camera.x - hw || e.x > f.camera.x + hw || e.y < y0 || e.y > y1) continue;
    let a = e.a * (1 - 0.45 * vento) + piega(e.x, e.y, t, verso, vento, e.fase);
    let h = e.h;
    for (const z of chi) {
      const dx = (e.x - z.x) / z.r;
      const dy = (e.y - z.y - 6) / (z.r * z.alta);
      const d = dx * dx + dy * dy;
      if (d < 1) {
        const p = Math.min(1, (1 - d) * 1.6);
        a += (dx >= 0 ? 1 : -1) * p * 1.15;
        h *= 1 - z.giu * p;
      }
    }
    for (const q of rami) {
      if (e.y < q.y - 10 || e.y > q.y + 90) continue;
      // ai due capi i fili tornano alti, e il ramo resta posato nel prato
      const sotto = liscio((e.x - q.x - q.da) / 50) * liscio((q.x + q.a - e.x) / 50);
      h = lerp(h, Math.min(h, Math.max(0, e.y - q.y - 9 - 5 * Math.sin(e.fase))), sotto);
    }
    if (rami.length && h < 5) continue;
    a = clamp(a, -1.45, 1.45);
    const tx = e.x + Math.sin(a) * h;
    const ty = e.y - Math.cos(a) * h;
    // il filo parte dritto e si piega in alto
    const mx = e.x + Math.sin(a * 0.35) * h * 0.55;
    const my = e.y - Math.cos(a * 0.35) * h * 0.55;
    const g = c.createLinearGradient(e.x, e.y, tx, Math.min(ty, e.y - 4));
    g.addColorStop(0, e.base0);
    g.addColorStop(0.28, e.base);
    // dove passa la raffica il prato si fa chiaro: è il pelo che si gira
    g.addColorStop(1, raffica(e.x, e.y, t, verso, vento) > 0.66 ? e.viva : e.punta);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(e.x - e.w / 2, e.y);
    c.quadraticCurveTo(mx - e.w * 0.45, my, tx, ty);
    c.quadraticCurveTo(mx + e.w * 0.45, my, e.x + e.w / 2, e.y);
    c.fill();
    if (e.fiore) {
      const R = 2.6 + e.h * 0.075;
      c.fillStyle = e.fiore;
      c.beginPath();
      for (let p = 0; p < 5; p++) {
        const b = (p / 5) * TAU + e.fase;
        c.moveTo(tx, ty);
        c.ellipse(tx + Math.cos(b) * R * 0.8, ty + Math.sin(b) * R * 0.6, R * 0.62, R * 0.44, b, 0, TAU);
      }
      c.fill();
      c.fillStyle = "#e0a033";
      c.beginPath();
      c.arc(tx, ty, R * 0.42, 0, TAU);
      c.fill();
    }
  }
}
