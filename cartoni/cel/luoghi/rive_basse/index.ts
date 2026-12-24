// Le rive basse: l'argine con le tane della Gente delle Rive, e il varco da cui la piena
// entra dritta. Quando qualcuno di grande ci si mette di traverso, l'acqua delle tane si ferma.

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, pennino, tela } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, dado, lerp, liscio, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { type Canneto, canneto, folto } from "../../attrezzi/mondo/canne";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { alPiede, stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { ACQUA_BASSA, DURO } from "../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../attrezzi/mondo/vento";
import { VERDI_VESPRO, acquaVicina, fondoDelLago } from "../vespro/comune/base";
import { citta } from "../vespro/comune/citta";
import { palo } from "../vespro/comune/legni";
import { lenzuolo, schiuma } from "../vespro/comune/piena";
import { type MassoTondo, massoTondo } from "../vespro/comune/sassi";

const W = 5200;
const H = 1800;
const OR = 800;
/** Il varco nell'argine: Rocco ci sta di traverso, coi piedi a `y`. */
export const VARCO = { x: 1900, largo: 860, y: 1400 } as const;
/** L'acqua: quella di sempre, e quanto sale al punto più alto. */
export const ACQUA = 1500;
export const SALE = 270;
/** Le tane: il centro della soglia. */
export const TANE = [{ x: 3080, y: 1330 }, { x: 3640, y: 1300 }, { x: 4220, y: 1326 }] as const;

/** La cima dell'argine: due spalle d'erba, e in mezzo il varco. Chi ci sta sopra poggia una trentina di px più giù. */
const spalla = (d: number) => liscio(clamp((d - VARCO.largo / 2) / 190));
export const cimaArgine = (x: number) => 1440 - spalla(Math.abs(x - VARCO.x)) * (290 + 90 * clamp((x - 2500) / 700) - 80 * clamp((x - 4500) / 700)) + Math.sin(x * 0.007) * 8;
const piede = (x: number) => 1420 + Math.sin(x * 0.005) * 8;
const inTana = (x: number, y: number) => TANE.some((q) => ((x - q.x) / 190) ** 2 + ((y - q.y + 80) / 190) ** 2 < 1);
const prato = prateria(W, VERDI_VESPRO, { da: 0, a: W, alto: (x) => cimaArgine(x), fondo: 1470, fitto: 10, h: [26, 56], seme: 1201, libero: (x, y) => inTana(x, y) || Math.abs(x - VARCO.x) < VARCO.largo / 2 + 60 || y > cimaArgine(x) + 130 });
const CANNE: Canneto = { da: 0, a: 900, y: [1100, 1180], h: [330, 560], n: 300, seme: 1203, fitto: (x) => clamp((900 - x) / 300) };
const MASSI: MassoTondo[] = [
  { x: 1370, y: 1440, w: 330, h: 170, seme: 1207 },
  { x: 2440, y: 1440, w: 350, h: 190, seme: 1209 },
  { x: 2650, y: 1470, w: 190, h: 90, seme: 1211 },
  { x: 1170, y: 1466, w: 170, h: 80, seme: 1213 },
];

const livello = (f: Fotogramma) => ACQUA - SALE * (f.meteo.piena ?? 0);
/** Quanto il varco è chiuso da chi ci sta dentro, 0…1. */
const tappo = (f: Fotogramma) => Math.max(0, ...f.attori.filter((a) => a.chi === "rocco").map((a) => liscio(1 - (Math.abs(a.x - VARCO.x) - 60) / 320)));

function tana(c: CanvasRenderingContext2D, l: NomeLuce, q: { x: number; y: number }, seme: number): void {
  const t = tono(l);
  const r = dado(seme);
  const bocca = (k: number): P[] => Array.from({ length: 15 }, (_, i) => {
    const u = Math.PI * (1 + i / 14);
    return [q.x + Math.cos(u) * 150 * k, q.y + 14 + Math.sin(u) * 200 * k * (0.97 + 0.03 * Math.sin(i * 0.9 + seme))];
  });
  const f = new Path2D();
  curva(bocca(1), 4).forEach((p, i) => (i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1])));
  f.closePath();
  // la terra smossa attorno
  for (let i = 0; i < 260; i++) {
    const u = Math.PI * (1 + r());
    const k = 0.95 + r() * 0.36;
    pennellata(c, q.x + Math.cos(u) * 150 * k, q.y + 14 + Math.sin(u) * 200 * k, 40 + r() * 30, 12, u + Math.PI / 2, t(mix("#6e553d", "#a88560", r())), r, 0.6);
  }
  c.fillStyle = t("#2c2524");
  c.fill(f);
  c.save();
  c.clip(f);
  for (let i = 0; i < 120; i++) pennellata(c, q.x + (r() - 0.5) * 300, q.y - r() * 190, 70, 14, (r() - 0.5) * 0.6, t(mix("#241f22", "#5b4635", r() * r())), r, 0.5);
  for (let i = 0; i < 90; i++) pennellata(c, q.x + (r() - 0.5) * 280, q.y + 8 - r() * r() * 34, 60, 6, (r() - 0.5) * 0.4, t(mix("#6b5636", "#c4a468", r())), r, 0.7);
  c.restore();
  // l'arco di rami intrecciati
  for (let j = 0; j < 4; j++) {
    const Q = curva(bocca(1.02 + j * 0.035), 5).map((p, i) => [p[0] + Math.sin(i * 0.35 + j * 1.7) * 2.6, p[1] + Math.cos(i * 0.35 + j * 1.7) * 2]);
    c.fillStyle = t(["#4b3b30", "#8a6f54", "#6a5442", "#b59770"][j]);
    c.fill(pennino(Q, 11 - j, [0.9, 0.9])!);
  }
}

/** L'acqua che entra dal varco e si apre a ventaglio verso di noi. */
function getto({ c }: Penna, f: Fotogramma, y: number, forza: number): void {
  if (forza <= 0.01) return;
  const t = tempoAria(f);
  const r = dado(1231);
  c.save();
  c.lineCap = "round";
  const chiaro = mix(TAVOLOZZE[f.fondale].riflesso, "#ffffff", 0.3);
  for (let i = 0; i < 150; i++) {
    const u = r() * 2 - 1;
    const dura = 0.9 + r() * 0.8;
    const v = ((t + r() * 5) % dura) / dura;
    // si apre soprattutto verso destra, dove stanno le tane
    const x = VARCO.x + u * VARCO.largo * 0.42 + v * v * (u * 380 + 460);
    const yy = y - 8 + v * 250 + Math.abs(u) * 14;
    const l = 20 + 90 * v;
    c.globalAlpha = forza * 0.5 * Math.sin(Math.PI * v) * (0.4 + 0.6 * r());
    c.strokeStyle = i % 3 ? chiaro : tono(f.fondale)("#5a625e");
    c.lineWidth = 3 + 7 * v;
    c.beginPath();
    c.moveTo(x, yy);
    c.quadraticCurveTo(x + (u * 0.6 + 0.5) * l * 0.6, yy + l * 0.3, x + (u + 0.9) * l, yy + l * 0.55);
    c.stroke();
  }
  // l'orlo bianco dove la corrente si rompe
  c.fillStyle = chiaro;
  for (let i = 0; i < 90; i++) {
    const u = r();
    const b = 0.5 + 0.5 * Math.sin(t * (3 + r() * 3) + r() * TAU);
    c.globalAlpha = forza * (0.2 + 0.5 * b);
    c.beginPath();
    c.ellipse(VARCO.x + (u - 0.5) * VARCO.largo * 0.86, y + 2 + r() * 20, 8 + 18 * b, 3 + 4 * b, 0, 0, TAU);
    c.fill();
  }
  c.restore();
}

export const luogo: Luogo = {
  id: "rive_basse",
  misura: { w: W, h: H, cx: 2600, cy: 960, z0: 0.66, zMin: 0.61 },
  // si cammina sulla cima dell'argine, che nel varco scende fino al fondo; il fango davanti alle tane sta più giù
  terra: (x) => cimaArgine(x) + 34,
  // nel varco l'acqua finisce dove comincia la riva
  suolo: (x, y) => (Math.abs(x - VARCO.x) < VARCO.largo / 2 && y < cimaArgine(x) - 8 ? ACQUA_BASSA : DURO),
  strati: [
    ...fondoDelLago({ w: W, h: H, or: OR, seme: 9, nubi: 9 }),
    citta({ w: W, h: H, p: 0.5, y: 950, seme: 1241, case_: [[700, 210], [1040, 230], [1420, 200], [1900, 220], [2260, 240], [2640, 200]], boschi: [[3000, 5600, 270]] }),
    {
      id: "laguna",
      p: 0.94,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        acquaVicina(c, l, { w: W, h: H, alto: 1000, seme: 1247 });
        return k;
      },
      vivo(pn, f) {
        const Q = f.meteo.piena ?? 0;
        if (Q > 0) lenzuolo(pn, f, { da: -700, a: W + 700, y: 1240 - 130 * Q, fondo: H, corrente: 60, forza: Q * 4 });
        else acquaViva(pn, f, { or: 1040, fondo: 1400, da: () => 0, a: () => W, seme: 1249, n: 420, scala: 1, mille: 4 });
      },
    },
    {
      id: "argine",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const colore = colorePrato(l, W, VERDI_VESPRO);
        folto(c, l, CANNE);
        const r = dado(1251);
        // nel varco si vede la laguna: il terreno comincia dal suo fondo
        stendiErba(c, { w: W, h: H, alto: cimaArgine, colore, seme: 1253 });
        // la scarpata di terra, tra l'erba della cima e il piede
        for (let i = 0; i < 5200; i++) {
          const x = r() * W;
          const a = cimaArgine(x);
          const b = piede(x);
          if (b - a < 60) continue;
          const v = Math.pow(r(), 0.8);
          pennellata(c, x, lerp(a + 90, b + 10, v), 60 + r() * 60, 12, (r() - 0.5) * 0.5 + 0.1, t(mix(mix("#a08358", "#6b563f", v), "#c6ab78", r() * 0.35)), r, 0.42 * clamp(v * 3));
        }
        // il fondo davanti: fango battuto e pozze
        for (let i = 0; i < 6200; i++) {
          const v = r();
          pennellata(c, r() * W, lerp(1425, H, v), 80 + r() * 130, 10 + v * 14, (r() - 0.5) * 0.1, t(mix("#8d7a5c", r() < 0.5 ? "#6a5c49" : "#ad9870", r() * 0.8)), r, 0.42 * clamp(v * 9));
        }
        TANE.forEach((q, i) => tana(c, l, q, 1259 + i));
        for (const m of MASSI) {
          massoTondo(c, l, m);
          alPiede(c, { x: m.x, y: m.y + 10, w: m.w * 0.45, h: 10, seme: m.seme }, colore, 34);
        }
        // la palizzata che reggeva l'argine: ai due lati del varco è rimasta in piedi, storta
        for (const d of [-1, 1])
          for (let i = 0; i < 4; i++) {
            const x = VARCO.x + d * (VARCO.largo / 2 + 20 + i * 62);
            palo(c, l, x, 1180 - i * 26 + r() * 30, 1452, 34, r, -d * (26 - i * 8));
          }
        for (let i = 0; i < 40; i++) alPiede(c, { x: r() * W, y: 1440 + r() * r() * 300, w: 24 + r() * 50, h: 10, seme: 1267 + i }, colore, 36);
        return k;
      },
      vivo(pn, f) {
        canneto(pn, f, CANNE);
        prato.dietro(pn, f);
        const Q = f.meteo.piena ?? 0;
        const y = livello(f);
        // dentro le tane l'acqua arriva sulla soglia, dietro a chi è in scena
        lenzuolo(pn, f, { da: -700, a: W + 700, y: y - 8, fondo: H, corrente: 40 * (1 - tappo(f)) + 8, forza: Q * 4 });
        getto(pn, f, y - 8, Q * (1 - tappo(f)));
        nebbia(pn, f, { da: -200, a: W + 200, y: 1150, h: 170, seme: 1277, forza: 0.5 });
      },
    },
  ],
  vivo(pn, f) {
    const Q = f.meteo.piena ?? 0;
    if (Q <= 0) return prato.davanti(pn, f);
    // davanti alle zampe: chi sta nell'acqua ci sta dentro
    const y = livello(f) + 26;
    const chiuso = tappo(f);
    lenzuolo(pn, f, { da: -700, a: W + 700, y, fondo: H, corrente: 40 * (1 - chiuso) + 8, forza: Q * 4 });
    for (const a of f.attori) if (a.y > y + 20) schiuma(pn, f, { x: a.x, y: y + 4, w: a.chi === "rocco" ? 760 * (a.scala ?? 1) : 220 * (a.scala ?? 1), corrente: 50 * (1 - chiuso), forza: 0.8 * clamp(Q * 3), seme: 1279 });
  },
  aria,
  primoPiano: ciuffi(["#5d6039", "#94783c", "#dcbe7a"], 33),
};
