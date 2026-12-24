// Il Gran Guado: a sinistra la riva nord col palo del controllo, in mezzo l'acqua bassa e larga,
// a destra la riva sud (ep09 s11-s15).

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, lerp, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { acquaViva } from "../../attrezzi/mondo/lago";
import { sotto } from "../../attrezzi/mondo/natura";
import { prateria } from "../../attrezzi/mondo/prateria";
import { ACQUA_BASSA, DURO, ERBA } from "../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../attrezzi/mondo/vento";
import { stendiAcqua } from "../vespro/comune/acqua";
import { palo, trave } from "../vespro/comune/legni";
import { ghiaia, massoTondo } from "../vespro/comune/sassi";
import { balla } from "../aperto/comune/carichi";
import { PRIMAVERA, distesa, riga, verde } from "../aperto/comune/distesa";

const W = 7600;
const H = 1800;
/** Le due rive: di qua il controllo, di là si ferma il mondo. In mezzo si cammina nell'acqua. */
export const RIVE = { nord: 2300, sud: 5300, y: 1330, fondo: 1420 } as const;
/** Il palo di Artiglio: la cima dove si posa. */
export const PALO = { x: 1500, cima: 560, y: 1210 } as const;
const PELO = 1392;
const dentro = (x: number) => clamp((x - RIVE.nord) / 340) * clamp((RIVE.sud - x) / 340);
/** Dove l'erba non cresce. */
const nuda = (x: number, y: number) => (x > RIVE.nord - 480 && x < RIVE.sud + 480) || (y > 1200 && y < 1520) || (Math.abs(x - 1430) < 460 && y < 1230);
const erba = prateria(W, PRIMAVERA, { da: 0, a: W, alto: () => 1130, fondo: 1790, fitto: 11, h: [18, 50], seme: 5401, libero: nuda });

function riva(c: CanvasRenderingContext2D, l: NomeLuce, d: -1 | 1): void {
  const t = tono(l);
  const r = dado(5403 + d);
  const x0 = d < 0 ? RIVE.nord : RIVE.sud;
  const orlo = (y: number) => x0 - d * ((y - 1120) * 0.3 + Math.sin(y * 0.016) * 26);
  c.save();
  c.beginPath();
  c.moveTo(d < 0 ? -10 : W + 10, 1126);
  c.lineTo(x0 - d * -40, 1126);
  for (let y = 1130; y <= H; y += 14) c.lineTo(orlo(y), y);
  c.lineTo(d < 0 ? -10 : W + 10, H);
  c.closePath();
  c.fillStyle = t("#a3916d");
  c.fill();
  c.clip();
  const [a, b] = d < 0 ? [0, x0 + 60] : [x0 - 260, W];
  verde(c, l, PRIMAVERA, { da: a, a: b, alto: () => 1126, fondo: H, seme: 5405 + d, velo: 0, scala: 1.6 });
  // la terra pestata: la colonna passa di qui da sempre
  for (let i = 0; i < 5200; i++) {
    const x = lerp(a, b, r());
    const vicino = clamp(1 - Math.abs(x - x0) / 640);
    const y = 1350 + (r() - 0.5) * lerp(320, 900, vicino);
    pennellata(c, x, y, 90, 12, (r() - 0.5) * 0.1, t(mix("#93805f", "#e3d3ab", r())), r, 0.6);
  }
  ghiaia(c, l, { da: Math.min(x0 - 420, x0 + 420), a: Math.max(x0 - 420, x0 + 420), alto: () => 1140, fondo: H, seme: 5407 + d, dove: (x, y) => clamp(1 - Math.abs(x - orlo(y)) / 260) });
  c.restore();
  // la riga bagnata
  for (let y = 1130; y < H; y += 9) pennellata(c, orlo(y) - d * 8, y, 40, 9, Math.PI / 2, t("#6f6350"), r, 0.35);
}
export const luogo: Luogo = {
  id: "gran_guado",
  misura: { w: W, h: H, cx: 3800, cy: 940, z0: 0.66, zMin: 0.61 },
  terra: (x) => lerp(RIVE.y, RIVE.fondo, clamp(dentro(x) * 1.3)),
  suolo: (x, y) => (dentro(x) > 0.2 ? ACQUA_BASSA : nuda(x, y) ? DURO : ERBA),
  strati: [
    ...distesa({ w: W, h: H, or: 760, seme: 7, nubi: 2, vie: [[-100, 60, 3, W + 100, 44, 3]], mandrie: true }),
    {
      id: "fiume",
      p: 0.6,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        verde(c, l, PRIMAVERA, { da: 0, a: W, alto: (x) => 990 + Math.sin(x * 0.0014) * 8, fondo: 1420, seme: 5409, velo: 0.14, scala: 1.3 });
        riga(c, l, [-20, 1080, 13, W + 20, 1080, 13], 0.12, 5411);
        // l'acqua che viene da lontano
        c.save();
        c.beginPath();
        c.moveTo(3700, 994);
        c.bezierCurveTo(3560, 1010, 3820, 1034, 3640, 1052);
        c.bezierCurveTo(3400, 1084, 2900, 1100, 1300, 1108);
        c.lineTo(1300, 1200);
        c.lineTo(5900, 1200);
        c.lineTo(6100, 1108);
        c.bezierCurveTo(4700, 1100, 4180, 1084, 4010, 1052);
        c.bezierCurveTo(3960, 1034, 3700, 1012, 3780, 994);
        c.closePath();
        c.clip();
        stendiAcqua(c, l, { da: 1200, a: 6200, or: 990, fondo: 1240, seme: 5413 });
        c.restore();
        return k;
      },
    },
    {
      id: "acqua",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(5415);
        c.save();
        c.beginPath();
        c.rect(1500, 1120, 4600, H);
        c.clip();
        stendiAcqua(c, l, { da: 1500, a: 6100, or: 1040, fondo: H, seme: 5417 });
        // bassa: sotto si vedono i sassi
        for (let i = 0; i < 900; i++) {
          const y = 1200 + r() * 600;
          c.fillStyle = rgba(t(mix("#8f8468", "#d9caa0", r())), 0.12 + r() * 0.16);
          c.beginPath();
          c.ellipse(1900 + r() * 3900, y, 14 + r() * 34, 5 + r() * 9, 0, 0, 7);
          c.fill();
        }
        c.restore();
        // in fondo si scioglie nell'acqua lontana
        c.save();
        c.globalCompositeOperation = "destination-out";
        const via = c.createLinearGradient(0, 1118, 0, 1210);
        via.addColorStop(0, "rgba(0,0,0,1)");
        via.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = via;
        c.fillRect(0, 1100, W, 110);
        c.restore();
        riva(c, l, -1);
        riva(c, l, 1);
        const q = dado(5419);
        palo(c, l, PALO.x, PALO.cima, PALO.y, 46, q);
        trave(c, l, [PALO.x - 90, PALO.cima + 16], [PALO.x + 90, PALO.cima + 12], 26, 0.6, q);
        palo(c, l, PALO.x - 420, 960, PALO.y, 34, q);
        for (const [x, y] of [[1090, 1206], [1700, 1216]]) balla(c, l, x + 40, y, 200, 120, x);
        for (const [x, y, w, h] of [[2560, 1190, 130, 70], [5080, 1184, 150, 90], [6500, 1176, 240, 180]]) massoTondo(c, l, { x, y, w, h, seme: x });
        return k;
      },
      vivo(pn, f) {
        erba.dietro(pn, f);
        acquaViva(pn, f, { or: 1120, fondo: 1780, da: (y) => RIVE.nord + (y - 1120) * 0.3 + 50, a: (y) => RIVE.sud - (y - 1120) * 0.3 - 50, seme: 5421, n: 420, scala: 1.1, mille: 3 });
      },
    },
  ],
  vivo(pn: Penna, f: Fotogramma) {
    erba.davanti(pn, f);
    // col peso l'acqua davanti alle zampe la fa già il terreno (docs/PESO.md)
    if (f.peso) return;
    // l'acqua davanti alle zampe: chiara, e i cerchi attorno a chi ci cammina dentro
    const { c } = pn;
    const t = tempoAria(f);
    const T = TAVOLOZZE[f.fondale];
    for (const a of f.attori) {
      const k = dentro(a.x);
      if (k < 0.2) continue;
      const g = a.chi === "rocco" ? 330 : 170;
      c.save();
      c.globalAlpha = 0.62 * k;
      c.fillStyle = mix(tono(f.fondale)("#7fa3a6"), T.riflesso, 0.35);
      c.beginPath();
      c.moveTo(a.x - g * 1.5, PELO + 14);
      for (let i = 0; i <= 24; i++) c.lineTo(a.x + (i / 12 - 1) * g * 1.5, PELO + Math.sin(i * 1.3 + t * 2) * 3 + 14 * Math.abs(i / 12 - 1));
      c.quadraticCurveTo(a.x, PELO + 130, a.x - g * 1.5, PELO + 14);
      c.fill();
      c.strokeStyle = mix(T.riflesso, "#ffffff", 0.4);
      c.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.32 + i / 3) % 1;
        c.globalAlpha = 0.5 * k * Math.sin(u * Math.PI);
        c.beginPath();
        c.ellipse(a.x, PELO + 22, g * (0.8 + u * 0.9), 18 + u * 26, 0, 0.15, 2.99);
        c.stroke();
      }
      c.restore();
    }
  },
  aria,
};
