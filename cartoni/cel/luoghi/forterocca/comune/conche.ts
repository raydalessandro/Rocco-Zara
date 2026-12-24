// La riva di una conca: l'acqua chiusa tra i muri, la città sopra, le bocche da cui l'acqua entra.
// La usano il molo, la conca ferma (anche gelata) e il mercato.

import type { Fotogramma, NomeLuce, Penna, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { clamp, dado, lerp, mix } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { type Specchio, acquaViva, nebbia } from "../../../attrezzi/mondo/lago";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { type Citta, citta, cittaViva } from "./citta";
import { abetaia, fondoDeiMonti, montagna } from "./monti";

type C = CanvasRenderingContext2D;

/** Monti e città: gli strati dietro a ogni conca. */
export function dietroLaConca(o: { w: number; h: number; or?: number; seme: number; nubi?: number; citta: Citta; velo?: number; gelo?: number; piu?(c: C, l: NomeLuce): void }): Strato[] {
  return [
    ...fondoDeiMonti({ w: o.w, h: o.h, or: o.or ?? 600, alti: 480, seme: o.seme, nubi: o.nubi, gelo: o.gelo, neve: o.gelo ? 0.8 : 0.4 }),
    {
      id: "citta",
      p: 0.5,
      dipingi(l) {
        const k = tela(o.w, o.h);
        const c = contesto(k);
        citta(c, l, { ...o.citta, gelo: o.gelo });
        o.piu?.(c, l);
        return k;
      },
      vivo(pn, f) {
        cittaViva(pn, f, o.citta);
        nebbia(pn, f, { da: -200, a: o.w + 200, y: o.citta.fondo - 90, h: 190, seme: o.seme + 11, forza: o.velo ?? 0.7 });
      },
    },
  ];
}

/** L'acqua di una conca, dal muro in fondo verso di noi: verde azzurra, coi muri che ci si specchiano. */
export function acquaDiConca(c: C, luce: NomeLuce, o: { da: number; a: number; or: number; fondo: number; seme: number; muro?: string }): void {
  const T = TAVOLOZZE[luce];
  const t = tono(luce);
  const r = dado(o.seme);
  const g = c.createLinearGradient(0, o.or, 0, o.fondo);
  for (const v of [0, 0.2, 0.5, 1]) g.addColorStop(v, mix(mix(sfuma(T.acqua, 0.3 + v * 0.7), t("#3f6a6e"), 0.4), t(o.muro ?? "#8b8478"), 0.42 * clamp(1 - v * 3.4)));
  c.fillStyle = g;
  c.fillRect(o.da, o.or, o.a - o.da, o.fondo - o.or);
  for (let i = 0; i < ((o.a - o.da) * (o.fondo - o.or)) / 700; i++) {
    const v = Math.pow(r(), 1.2);
    const chiara = r() < 0.3;
    pennellata(c, lerp(o.da, o.a, r()), lerp(o.or + 4, o.fondo, v), 60 + r() * 150, 4 + v * 14, 0, mix(mix(sfuma(T.acqua, 0.3 + v * 0.7), t("#3f6a6e"), 0.4), chiara ? T.riflesso : t("#29474f"), r() * 0.34), r, 0.4);
  }
}
/** Il ghiaccio: uno specchio, con sotto i monti a testa in giù e le crepe bianche sottili. */
export function ghiaccio(c: C, luce: NomeLuce, o: { w: number; or: number; fondo: number; seme: number }): void {
  const T = TAVOLOZZE[luce];
  const t = tono(luce);
  const r = dado(o.seme);
  c.save();
  c.beginPath();
  c.rect(0, o.or, o.w, o.fondo - o.or);
  c.clip();
  c.fillStyle = sfuma(T.acqua, 0.3);
  c.fillRect(0, o.or, o.w, o.fondo - o.or);
  // capovolto: la parete dei monti
  c.save();
  c.translate(0, o.or * 2);
  c.scale(1, -1);
  const [n, s] = [8, o.w / 8];
  const q = dado(o.seme + 1);
  montagna(c, luce, { pts: Array.from({ length: n + 1 }, (_, i) => [-40 + i * s * 1.02, o.or - 120 - (i % 2 ? 300 : 130) * (0.8 + q() * 0.4)]), base: o.or + 10, seme: o.seme + 3, velo: 0.4, neve: 0.8, scala: 1.4 });
  abetaia(c, luce, { pts: Array.from({ length: n + 1 }, (_, i) => [-40 + i * s * 1.02, o.or - 40 - q() * 90]), base: o.or + 10, seme: o.seme + 5, velo: 0.4, scala: 1.1, gelo: 0.7 });
  c.restore();
  const g = c.createLinearGradient(0, o.or, 0, o.fondo);
  const ice = mix(t("#e2eef5"), "#ffffff", 0.12);
  g.addColorStop(0, `${ice}66`);
  g.addColorStop(0.4, `${ice}a0`);
  g.addColorStop(1, `${mix(ice, t("#8fb2c4"), 0.5)}b0`);
  c.fillStyle = g;
  c.fillRect(0, o.or, o.w, o.fondo - o.or);
  for (let i = 0; i < o.w * 0.34; i++) {
    const v = r();
    pennellata(c, r() * o.w, lerp(o.or, o.fondo, v), 120 + r() * 260, 3 + v * 12, 0, r() < 0.6 ? t("#eef5fa") : t("#86a7b8"), r, 0.16);
  }
  // le crepe: poche, lunghe
  c.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    let [x, y] = [r() * o.w, lerp(o.or + 40, o.fondo, r())];
    let a = (r() - 0.5) * 0.7 + (r() < 0.5 ? Math.PI : 0);
    c.strokeStyle = t("#f4f9fc");
    c.globalAlpha = 0.5;
    for (let j = 0; j < 7; j++) {
      c.lineWidth = 2.6 - j * 0.3;
      c.beginPath();
      c.moveTo(x, y);
      x += Math.cos(a) * 60;
      y += Math.sin(a) * 22;
      c.lineTo(x, y);
      c.stroke();
      a += (r() - 0.5) * 0.9;
    }
  }
  c.globalAlpha = 1;
  // la neve sottile, soffiata in lingue
  for (let i = 0; i < 700; i++) {
    const y = lerp(o.or, o.fondo, r());
    const x = r() * o.w;
    if (Math.sin(x * 0.0035 + y * 0.02) + Math.sin(x * 0.0013 - y * 0.011) < 0.9) continue;
    pennellata(c, x, y, 90 + r() * 120, 8 + r() * 10, 0.03, t("#f6fafc"), r, 0.4);
  }
  c.restore();
}
export const specchio = (o: { w: number; or: number; fondo: number; seme: number; davanti?: Specchio["davanti"] }): ((pn: Penna, f: Fotogramma) => void) => {
  const S: Specchio = { or: o.or, fondo: o.fondo, da: () => 0, a: () => o.w, seme: o.seme, n: Math.round(o.w * 0.07), scala: 1.5, mille: 1.6, davanti: o.davanti };
  return (pn, f) => acquaViva(pn, f, S);
};
