// L'argine delle conche alte: pietre grandi, una fila sola dal fianco della montagna al salto
// dell'acqua. Le chiavi hanno l'incastro storto, tagliato come il corno di Rocco (ep07).

import type { Fotogramma, Luogo, NomeLuce, Penna, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { clamp, dado, lerp, liscio, mix, rgba } from "../../../motore/numeri";
import { pennellata, sfuma } from "../../../motore/pittura";
import { nebbia } from "../../../attrezzi/mondo/lago";
import { profilo } from "../../../attrezzi/mondo/natura";
import { NEVE } from "../../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { aria } from "../../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../../attrezzi/mondo/vento";
import { palo } from "../../vespro/comune/legni";
import { massoTondo } from "../../vespro/comune/sassi";
import { rotolo } from "../../forterocca/comune/banchi";
import { fiamma } from "../../forterocca/comune/fuochi";
import { fondoDeiMonti } from "../../forterocca/comune/monti";
import { CALCE, PIETRA, blocco, cordoncino, eNotte, muro } from "../../forterocca/comune/pietra";
import { salto, saltoVivo } from "../../forterocca/comune/salti";
import { neve } from "../../neve_antica/comune/neve";

type C = CanvasRenderingContext2D;
export const DW = 5400;
export const DH = 1800;
export const TERRA = 1300;
export const DIGA = { cima: 420, base: 1200 } as const;
/** La breccia: la soglia in basso, i due fianchi. Rocco ci sta di traverso, col muso a sinistra. */
export const BRECCIA = { x: 3060, soglia: 1190, largo: 860, bocca: 1120 } as const;
/** La bocca dell'incastro vuoto, nel fianco della pietra madre: ci va la base del corno. */
export const INCASTRO = { x: 2636, y: 800 } as const;
/** Le torce, di notte: [x, base della fiamma]. */
export const TORCE = [[620, 1010], [1720, 1000], [2300, 1016], [3940, 1010], [4860, 1004]] as const;

/**
 * Il vuoto della chiave: un uncino, con la bocca a destra in (0, 0) e la punta in alto a sinistra.
 * Alla scala 1 è grande come il corno di Rocco a zoom 1.
 */
export function uncino(s = 1): Path2D {
  const f = new Path2D();
  const P = (x: number, y: number) => [x * s, y * s] as const;
  f.moveTo(...P(4, -62));
  f.bezierCurveTo(...P(-50, -66), ...P(-84, -118), ...P(-92, -232));
  f.bezierCurveTo(...P(-150, -160), ...P(-168, -58), ...P(-128, 6));
  f.bezierCurveTo(...P(-94, 58), ...P(-40, 70), ...P(4, 62));
  f.closePath();
  return f;
}
/** Una pietra-chiave al suo posto: la faccia chiara nell'uncino, agganciata alla vicina. */
export function chiave(c: C, luce: NomeLuce, x: number, y: number, s: number, seme: number, girata = false, vuota = false): void {
  const t = tono(luce);
  const r = dado(seme);
  c.save();
  c.translate(x, y);
  if (girata) c.rotate(Math.PI);
  const f = uncino(s);
  c.lineJoin = "round";
  c.strokeStyle = t("#4a4544");
  c.lineWidth = 9 * s;
  c.stroke(f);
  c.fillStyle = t(vuota ? "#26262d" : "#b9ac94");
  c.fill(f);
  c.save();
  c.clip(f);
  for (let i = 0; i < 90; i++) {
    const [px, py] = [(-170 + r() * 180) * s, (-240 + r() * 320) * s];
    if (vuota) pennellata(c, px, py, 60 * s, 14 * s, -1.1, t(mix("#1e1e26", "#4b4a50", r() * clamp(1 + px / (170 * s)))), r, 0.5);
    else pennellata(c, px, py, 56 * s, 14 * s, -1 + (r() - 0.5) * 0.6, t(mix("#8f8674", "#efe4c9", clamp(0.5 - py / (460 * s) + (r() - 0.5) * 0.5))), r, 0.5);
  }
  if (vuota) {
    // l'orlo interno, dalla parte della luce: si legge che è profondo
    c.strokeStyle = t("#8d8678");
    c.lineWidth = 20 * s;
    c.globalAlpha = 0.7;
    c.stroke(f);
  }
  c.restore();
  c.strokeStyle = t(vuota ? "#f0e6cc" : "#fff3d6");
  c.lineWidth = 3.4 * s;
  c.globalAlpha = 0.8;
  c.stroke(f);
  c.restore();
}

const mezza = (y: number) => lerp(BRECCIA.bocca, BRECCIA.largo, clamp((y - DIGA.cima) / (BRECCIA.soglia - DIGA.cima))) / 2;
/** I fianchi della breccia, a denti: la roccia si è aperta lungo i giunti. */
function fianco(y: number, d: -1 | 1): number {
  const g = Math.floor((y - DIGA.cima) / 128);
  // vicino all'incastro la pietra madre sta tutta fuori, col suo fianco dritto
  if (d < 0 && y > 540 && y < 950) return INCASTRO.x;
  return BRECCIA.x + d * (mezza(DIGA.cima + g * 128 + 64) + ((g * 37) % 5) * 16 - 30);
}
function vuoto(): Path2D {
  const f = new Path2D();
  const y0 = DIGA.cima - 60;
  f.moveTo(fianco(y0, -1), y0);
  for (let y = y0; y <= BRECCIA.soglia; y += 4) f.lineTo(fianco(y, -1), y);
  for (let y = BRECCIA.soglia; y >= y0; y -= 4) f.lineTo(fianco(y, 1), y);
  f.closePath();
  return f;
}
const cimaDiga = (x: number) => DIGA.cima + Math.sin(x * 0.0021) * 10 - 340 * clamp((560 - x) / 900) ** 1.4;

/** La breccia da dietro: le pietre franate, bagnate, e la brina. L'acqua ci passa in mezzo. */
function franata(c: C, l: NomeLuce): void {
  const alto = profilo([[2400, 660], [2700, 700], [2960, 860], [3160, 880], [3400, 720], [3760, 640]]);
  // a gradini: sono pietre cadute, non una buca liscia
  const gradini = (x: number) => alto(Math.floor((x + 40) / 96) * 96) + ((Math.floor((x + 40) / 96) * 29) % 34);
  muro(c, l, { da: 2420, a: 3740, alto: gradini, fondo: 1210, corso: 104, seme: 4005, vecchio: 1, tinta: ["#4b4e57", "#73767a", "#a3a39c"], gelo: 0.5, bagnato: (x) => clamp(1.5 - Math.abs(x - 3060) / 220) });
  c.fillStyle = "rgba(30,34,48,.34)";
  c.beginPath();
  c.moveTo(2420, 1220);
  for (let x = 2420; x <= 3740; x += 12) c.lineTo(x, gradini(x));
  c.lineTo(3740, 1220);
  c.fill();
  for (const [x, y, w, h] of [[2760, 1216, 150, 120], [3370, 1220, 170, 140], [3180, 1236, 90, 66], [2920, 1240, 80, 54]]) massoTondo(c, l, { x, y, w, h, seme: 4007 + x });
}
export interface Diga {
  stato: "breccia" | "chiuso";
}
/** L'argine intero, dipinto: serve in primo piano e, rimpicciolito, dalla Via. */
export function dipingiDiga(c: C, l: NomeLuce, o: Diga): void {
  const t = tono(l);
  const r = dado(4011);
  const F = { da: -40, a: DW + 40, alto: cimaDiga, fondo: DIGA.base + 6, corso: 128, seme: 4013, vecchio: 0.8, gelo: 0.9 };
  if (o.stato === "breccia") franata(c, l);
  c.save();
  if (o.stato === "breccia") {
    const f = new Path2D();
    f.rect(-100, -400, DW + 200, DH + 400);
    f.addPath(vuoto());
    c.clip(f, "evenodd");
  }
  muro(c, l, F);
  // il piede scuro, dove trasuda
  const g = c.createLinearGradient(0, DIGA.base - 190, 0, DIGA.base);
  g.addColorStop(0, "rgba(48,54,70,0)");
  g.addColorStop(1, "rgba(48,54,70,.42)");
  c.fillStyle = g;
  c.fillRect(-40, DIGA.base - 190, DW + 80, 200);
  // la pietra madre, tutta d'un pezzo, e le sue sorelle dall'altra parte
  blocco(c, l, [[INCASTRO.x - 470, 540], [INCASTRO.x, 540], [INCASTRO.x, 950], [INCASTRO.x - 470, 950]], r, { gelo: 0.5, tinta: ["#7a736c", "#b3a994", "#eadfc4"] });
  c.restore();
  if (o.stato === "breccia") {
    // lo spessore dei fianchi rotti
    c.fillStyle = t("#4d4a4e");
    for (const d of [-1, 1] as const)
      for (let y = DIGA.cima; y < BRECCIA.soglia; y += 4) {
        const x = fianco(y, d);
        c.fillRect(d < 0 ? x : x - 26, y, 26, 4.5);
      }
    chiave(c, l, INCASTRO.x, INCASTRO.y, 1, 4015, false, true);
  } else {
    // dove c'era la breccia, le pietre nuove: più chiare, e tra le vecchie si vedono
    c.save();
    c.clip(vuoto());
    muro(c, l, { ...F, da: 2380, a: 3780, seme: 4017, corso: 118, vecchio: 0.5, tinta: CALCE, gelo: 0.3 });
    c.restore();
    chiave(c, l, INCASTRO.x, INCASTRO.y, 1, 4015);
    cordoncino(c, l, INCASTRO.x + 44, INCASTRO.y - 60, 120, 4019);
  }
  // le chiavi storte, agganciate a due a due
  for (const [x, y] of [[560, 820], [1500, 760], [4060, 780], [4900, 830]]) {
    chiave(c, l, x, y, 0.82, 4021 + x);
    chiave(c, l, x, y, 0.82, 4023 + x, true);
    cordoncino(c, l, x - 176, y - 30, 92, 4025 + x);
  }
}
const veli = new Map<NomeLuce, HTMLCanvasElement>();
function velo(l: NomeLuce): HTMLCanvasElement {
  let k = veli.get(l);
  if (!k) {
    k = tela(800, 520);
    salto(contesto(k), l, { x: 400, w: 730, y0: 4, y1: 516, seme: 4029, apre: 1.07 });
    veli.set(l, k);
  }
  return k;
}
/** L'acqua nella breccia: 0 un filo che canta … 1 la piena che passa. */
export function acquaDiBreccia(pn: Penna, f: Fotogramma, piena: number): void {
  const { c } = pn;
  const l = f.fondale;
  const T = TAVOLOZZE[l];
  const t = tempoAria(f);
  const k = liscio(clamp(piena));
  const chiaro = mix("#f1f7f8", T.riflesso, 0.35);
  const w = lerp(64, BRECCIA.largo - 90, k);
  const y0 = lerp(884, 690, k);
  const x = BRECCIA.x + lerp(4, 0, k);
  const corda = c.createLinearGradient(0, y0, 0, BRECCIA.soglia);
  corda.addColorStop(0, mix(sfuma(T.acqua, 0.7), "#3d6272", 0.4));
  corda.addColorStop(0.4, mix(sfuma(T.acqua, 0.5), chiaro, 0.24));
  corda.addColorStop(1, mix(sfuma(T.acqua, 0.3), chiaro, 0.55));
  c.save();
  c.globalAlpha = 0.92;
  c.fillStyle = corda;
  c.beginPath();
  c.moveTo(x - w / 2, y0 + 4 + 10 * k);
  for (let i = 0; i <= 12; i++) c.lineTo(x + w * (i / 12 - 0.5), y0 + Math.sin(i * 1.7 + t * 2.1) * 12 * k);
  c.lineTo(x + w * 0.54, BRECCIA.soglia + 10);
  c.lineTo(x - w * 0.54, BRECCIA.soglia + 10);
  c.fill();
  c.clip();
  c.globalAlpha = 0.6;
  c.drawImage(velo(l), x - w * 0.56, y0, w * 1.12, BRECCIA.soglia + 10 - y0);
  c.restore();
  saltoVivo(pn, f, { x, w, y0, y1: BRECCIA.soglia, seme: 4031, apre: 1.08, forza: 0.7 + 0.3 * k });
  // quella che è già passata corre verso di noi, sulla roccia
  const giu = lerp(60, 430, k);
  c.save();
  const g = c.createLinearGradient(0, BRECCIA.soglia, 0, BRECCIA.soglia + giu);
  const corpo = mix(sfuma(T.acqua, 0.5), "#4a7486", 0.3);
  g.addColorStop(0, rgba(corpo, 0.86));
  g.addColorStop(0.7, rgba(corpo, 0.6));
  g.addColorStop(1, rgba(corpo, 0));
  c.fillStyle = g;
  const L = (v: number) => w * 0.55 + lerp(26, 620, k) * Math.pow(v, 0.55);
  c.beginPath();
  for (let i = 0; i <= 14; i += 0.25) c.lineTo(x - L(i / 14) - (Math.sin(i * 1.3 + t) + Math.sin(i * 2.7 - t * 0.6)) * (6 + 16 * k), BRECCIA.soglia + (i / 14) * giu);
  for (let i = 14; i >= 0; i -= 0.25) c.lineTo(x + L(i / 14) + (Math.sin(i * 1.9 - t) + Math.sin(i * 3.1 + t * 0.7)) * (6 + 16 * k), BRECCIA.soglia + (i / 14) * giu);
  c.fill();
  c.lineCap = "round";
  c.strokeStyle = chiaro;
  const r = dado(4033);
  for (let i = 0; i < 12 + 190 * k; i++) {
    const v = (t * (0.24 + r() * 0.2) + r()) % 1;
    const u = r() * 2 - 1;
    c.globalAlpha = 0.6 * Math.sin(v * Math.PI);
    c.lineWidth = 2 + 6 * v * k;
    const px = x + u * L(v) * 0.94;
    const y = BRECCIA.soglia + v * giu * 0.94;
    c.beginPath();
    c.moveTo(px - 26 - 30 * v, y);
    c.quadraticCurveTo(px, y + 7, px + 26 + 30 * v, y - 2);
    c.stroke();
  }
  c.restore();
}
export function creaArgine(o: { id: string } & Diga): Luogo {
  const terra: Strato = {
    id: "argine",
    p: 1,
    dipingi(l) {
      const k = tela(DW, DH);
      const c = contesto(k);
      dipingiDiga(c, l, o);
      neve(c, l, { da: 0, a: DW, alto: (x) => DIGA.base - 6 + Math.sin(x * 0.006) * 6, fondo: DH, seme: 4041 });
      const r = dado(4043);
      for (const [x, y] of TORCE) palo(c, l, x, y + 14, 1256, 26, r);
      // le pietre di scorta e le corde delle squadre
      for (const [x, w, h] of [[1060, 230, 130], [1290, 190, 108], [4400, 240, 140]]) blocco(c, l, [[x, 1262 - h], [x + w, 1262 - h], [x + w, 1262], [x, 1262]], r, { gelo: 0.7, tinta: o.stato === "chiuso" ? CALCE : PIETRA });
      for (const [x, y] of [[1560, 1282], [4250, 1286], [4740, 1290]]) rotolo(c, l, x, y, 170, 4045 + x);
      return k;
    },
    vivo(pn, f) {
      if (o.stato === "breccia") acquaDiBreccia(pn, f, f.meteo.piena ?? 0);
      if (eNotte(f.fondale)) for (const [x, y] of TORCE) fiamma(pn, f, { x, y: y + 22, h: 104, seme: x, lume: 6.4 });
    },
  };
  return {
    id: o.id,
    misura: { w: DW, h: DH, cx: 2900, cy: 900, z0: 0.66, zMin: 0.61 },
    terra: () => TERRA,
    suolo: NEVE,
    strati: [
      ...fondoDeiMonti({ w: DW, h: DH, or: 700, alti: 640, seme: 21, neve: 0.95, gelo: 1, luna: { x: DW * 0.72, y: 150, r: 44 }, nudo: true }),
      {
        // la conca alta, dietro all'argine: si vede solo dalla breccia
        id: "alta",
        p: 0.7,
        dipingi: () => tela(8, 8),
        vivo: (pn, f) => nebbia(pn, f, { da: -200, a: DW + 200, y: 640, h: 200, seme: 4051, forza: 0.6 }),
      },
      terra,
    ],
    aria,
  };
}
