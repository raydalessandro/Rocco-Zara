// Rivalba dall'alto: la città posata sull'acqua, i Massi piccoli in mezzo, e in basso le rive
// con le tane. È la prima veduta di ep03; con la piena (ep04) l'acqua sale sulle rive.

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, TAU, clamp, dado, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { ciuffi } from "../../attrezzi/mondo/ciuffi";
import { acquaViva, nebbia } from "../../attrezzi/mondo/lago";
import { profilo, stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { conRiflesso, rompi } from "../vespro/comune/acqua";
import { VERDI_VESPRO, fondoDelLago } from "../vespro/comune/base";
import { colle } from "../vespro/comune/colli";
import { palafitta, passerella } from "../vespro/comune/legni";
import { lenzuolo, schiuma } from "../vespro/comune/piena";
import { massoTondo } from "../vespro/comune/sassi";

const W = 4600;
const H = 1800;
const OR = 440;
/** Le file di case, dalla più lontana: quota dell'acqua, larghezza, x. */
const FILE: readonly (readonly [number, number, readonly number[]])[] = [
  [610, 92, [1330, 1500, 1690, 1850, 2620, 2790, 2960, 3140]],
  [742, 138, [1040, 1290, 1560, 1800, 2840, 3090, 3350, 3590]],
  [930, 214, [860, 1240, 1620, 3040, 3420, 3810]],
];
/** I Massi, piccoli, in mezzo alle case. */
export const MASSI = [1900, 2010, 2130, 2270, 2420, 2540, 2650].map((x, i) => ({ x, y: 968, w: [92, 98, 106, 142, 108, 98, 88][i], h: [28, 34, 42, 74, 42, 34, 28][i] }));
/** La riva bassa, e le tane che ci guardano dentro. */
const RIVA: P[] = [[-60, 1130], [420, 1160], [900, 1230], [1500, 1286], [2100, 1300], [2700, 1290], [3300, 1236], [3900, 1160], [W + 60, 1110]];
const riva = profilo(RIVA);
export const TANE = [1420, 1700, 1990, 2580, 2860].map((x) => ({ x, y: Math.round(riva(x)) + 66 }));
const CIGLIO = (x: number) => 1540 - 120 * Math.pow(clamp(Math.abs(x - 2300) / 2300), 1.5) + Math.sin(x * 0.006) * 10;
const prato = prateria(W, VERDI_VESPRO, { da: 0, a: W, alto: CIGLIO, fondo: 1790, fitto: 13, h: [30, 90], seme: 1401 });

const MISURA: Luogo["misura"] = { w: W, h: H, cx: 2300, cy: 900, z0: 0.66, zMin: 0.61 };

export const luogo: Luogo = {
  id: "rivalba_alto",
  misura: MISURA,
  terra: (x) => CIGLIO(x) + 50,
  strati: [
    ...fondoDelLago({ misura: MISURA, w: W, h: H, or: OR, seme: 11, nubi: 11, luna: { x: 1900, y: 200, r: 44 } }),
    {
      id: "citta",
      p: 0.55,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        FILE.forEach(([y, w, X], n) => {
          const s = w / 800;
          conRiflesso(c, { w: W, h: H, y, giu: 40 + w * 0.5, forza: 0.58, schiaccia: 0.9 }, (d) => {
            for (let i = 0; i < X.length - 1; i++) {
              const largo = X[i + 1] - X[i];
              // in mezzo le passerelle arrivano ai Massi solo dalla fila davanti
              if (largo < w * 2.2) passerella(d, l, { da: X[i] + w * 0.45, a: X[i + 1] - w * 0.45, y: y - 146 * s, acqua: y + 2, seme: 1407 + n * 20 + i, s, parapetto: true, fondo: 40 * s });
            }
            if (n === 2) for (const [da, a] of [[1720, 1850], [2700, 2940]]) passerella(d, l, { da, a, y: y - 146 * s, acqua: y + 2, seme: 1471 + da, s, parapetto: true, fondo: 40 * s });
            for (const x of X) palafitta(d, l, { x, acqua: y + 2, w, seme: 1409 + x });
          });
        });
        conRiflesso(c, { w: W, h: H, y: 968, giu: 60, forza: 0.6 }, (d) => MASSI.forEach((m, i) => massoTondo(d, l, { ...m, seme: 951 + i, piatto: 0.8, pancia: 2 })));
        rompi(c, l, { da: 700, a: 4000, or: 976, fondo: 1080, seme: 1411, n: 160, v0: 0.4 });
        return k;
      },
      vivo(pn, f) {
        const P = f.meteo.piena ?? 0;
        if (P > 0) {
          lenzuolo(pn, f, { da: 0, a: W, y: 984 - 14 * P, fondo: H, corrente: 26 * f.meteo.verso, forza: P * 5 });
          MASSI.forEach((m, i) => schiuma(pn, f, { x: m.x, y: 970 - 12 * P, w: m.w * 0.9, corrente: 20, forza: P * 0.8, seme: 1413 + i }));
        } else acquaViva(pn, f, { or: 990, fondo: 1290, da: () => 0, a: () => W, seme: 1417, n: 300, scala: 0.7, mille: 4 });
        nebbia(pn, f, { da: -200, a: W + 200, y: 640, h: 130, seme: 1419, forza: 0.7 });
      },
    },
    {
      id: "rive",
      p: 0.72,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(1423);
        const colore = colorePrato(l, W, VERDI_VESPRO);
        stendiErba(c, { w: W, h: H, alto: (x) => riva(x) + 20, colore, seme: 1427 });
        for (let i = 0; i < 2600; i++) {
          const x = r() * W;
          const v = r() * r();
          pennellata(c, x, riva(x) + 8 + v * 60, 40 + r() * 50, 6, (r() - 0.5) * 0.2, t(mix("#8c7450", "#cbb584", r())), r, 0.6 * (1 - v));
        }
        for (const q of TANE) {
          for (let i = 0; i < 90; i++) {
            const u = Math.PI * (1 + r());
            pennellata(c, q.x + Math.cos(u) * 34, q.y + Math.sin(u) * 42, 18, 6, u + Math.PI / 2, t(mix("#6e553d", "#b8976b", r())), r, 0.7);
          }
          c.fillStyle = t("#2c2524");
          c.beginPath();
          c.ellipse(q.x, q.y, 27, 34, 0, Math.PI, TAU);
          c.fill();
        }
        colle(c, l, { pts: [[-60, 1230], [380, 1290], [900, 1400], [1500, 1490], [2300, 1520], [3100, 1480], [3700, 1380], [4200, 1270], [W + 60, 1220]], base: 1760, scala: 1.6, velo: 0.06, seme: 1429, caldo: 0.14 });
        return k;
      },
      vivo(pn, f) {
        const P = f.meteo.piena ?? 0;
        // l'acqua mangia la riva fino alle soglie, ma il bosco davanti resta all'asciutto
        if (P <= 0) return;
        const { c } = pn;
        c.save();
        c.beginPath();
        c.moveTo(0, 900);
        for (let x = 0; x <= W; x += 40) c.lineTo(x, riva(x) + 16 + 58 * P + Math.sin(x * 0.02) * 5);
        c.lineTo(W, 900);
        c.closePath();
        c.clip();
        lenzuolo(pn, f, { da: 0, a: W, y: 1080, fondo: 1420, corrente: 30 * f.meteo.verso, forza: P * 5 });
        c.restore();
      },
    },
    {
      id: "ciglio",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        stendiErba(contesto(k), { w: W, h: H, alto: CIGLIO, colore: colorePrato(l, W, VERDI_VESPRO), seme: 1433 });
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo: prato.davanti,
  aria,
  primoPiano: ciuffi(["#5d6039", "#94783c", "#dcbe7a"], 37),
};
