// La salita alle Pietre: un cammino solo, da sinistra a destra, in quattro tappe. L'inizio
// nell'erba, il pendio nel sole, la nuvola, la lastra stretta sul vuoto (ep08 s06-s07).

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { alPiede, profilo, stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../attrezzi/mondo/vento";
import { massoTondo } from "../vespro/comune/sassi";
import { fondoDeiMonti, montagna } from "../forterocca/comune/monti";
import { VERDI_CONCA } from "../forterocca/comune/strada";
import { pianoDiRoccia } from "../orlo/comune/cresta";

const W = 7600;
const H = 1800;
/** Il centro di ogni tappa: dove mettere la camera, e la quota a cui si cammina. */
export const TAPPE = { inizio: { x: 1100, y: 1330 }, sole: { x: 2900, y: 1200 }, nuvola: { x: 4600, y: 1100 }, lastra: { x: 6400, y: 1040 } } as const;
const cammino = profilo([[-40, 1350], [1100, 1330], [2000, 1270], [2900, 1200], [3800, 1140], [4600, 1100], [5500, 1050], [6000, 1040], [7000, 1040], [W + 40, 1000]]);
const alto = (x: number) => cammino(x) - 90 + Math.sin(x * 0.007) * 10;
const ERBA = 5200;
/** Dove l'erba non cresce. */
const nuda = (x: number, y: number) => Math.abs(y - cammino(x)) < 46;
const prato = prateria(W, VERDI_CONCA, { da: 0, a: ERBA - 300, alto, fondo: 1790, fitto: 12, h: [20, 64], seme: 4601, libero: nuda, fiori: { quanti: 0.05, colori: ["#fff6e0", "#e9b64c", "#c98bb0"] } });

export const luogo: Luogo = {
  id: "salita_pietre",
  misura: { w: W, h: H, cx: 2600, cy: 860, z0: 0.66, zMin: 0.61 },
  terra: cammino,
  suolo: erbaTranne((x, y) => x > ERBA - 300 || nuda(x, y)),
  strati: [
    ...fondoDeiMonti({ w: W, h: H, or: 700, alti: 520, seme: 29, neve: 0.16, nubi: 2 }),
    {
      id: "parete",
      p: 0.55,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        montagna(c, l, { pts: [[1500, 1200], [2100, 1010], [2700, 880], [3300, 760], [3900, 800], [4500, 560], [5100, 640], [5700, 420], [6400, 520], [7100, 340], [W + 60, 380]], base: 1420, seme: 4603, velo: 0.1, neve: -1, scala: 1.7, ombra: "#7c7a80", sole: "#e0d0b2" });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: 1200, a: W + 200, y: 1080, h: 240, seme: 4605, forza: 0.9 }),
    },
    {
      id: "pendio",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(4607);
        const colore = colorePrato(l, W, VERDI_CONCA);
        stendiErba(c, { w: W, h: H, alto, colore, seme: 4609 });
        // il sentiero, battuto da tante estati
        for (let i = 0; i < 4200; i++) {
          const x = r() * ERBA;
          pennellata(c, x, cammino(x) + (r() - 0.5) * 84, 60 + r() * 60, 10, Math.atan2(cammino(x + 40) - cammino(x), 40), t(mix("#94805f", "#e0cda4", r())), r, 0.6);
        }
        // più su l'erba finisce: roccia, col confine rotto
        c.save();
        c.beginPath();
        c.moveTo(W, 0);
        c.lineTo(5180, 0);
        for (let y = 900; y <= H; y += 11) c.lineTo(5010 - (y - 1000) * 0.12 + Math.sin(y * 0.021) * 40 + (r() - 0.5) * 130, y);
        c.lineTo(W, H);
        c.closePath();
        c.clip();
        pianoDiRoccia(c, l, { da: 4700, a: W, alto, fondo: H, seme: 4611, erba: 0.6 });
        c.restore();
        // la lastra stretta: il suo fianco scende a facce, e poi non si vede più niente
        const F = TAVOLOZZE[l].foschia.colore;
        const bordo = (x: number) => cammino(x) + 100 + (x < 5900 ? ((5900 - x) / 400) ** 1.5 * 700 : 0) + Math.sin(x * 0.013) * 12 + ((Math.floor(x / 74) * 31) % 22);
        const lato = new Path2D();
        lato.moveTo(5420, H);
        for (let x = 5420; x <= W; x += 10) lato.lineTo(x, Math.min(H, bordo(x)));
        lato.lineTo(W, H);
        lato.closePath();
        c.save();
        c.clip(lato);
        const g = c.createLinearGradient(0, 1130, 0, 1720);
        g.addColorStop(0, t("#6a6460"));
        g.addColorStop(0.45, mix(t("#7f7c7c"), F, 0.45));
        g.addColorStop(1, mix(t("#93a2ab"), F, 0.86));
        c.fillStyle = g;
        c.fillRect(5400, 1000, W - 5400, H - 1000);
        for (let i = 0; i < 2600; i++) {
          const x = 5420 + r() * (W - 5420);
          const y = 1110 + r() ** 1.4 * 600;
          const v = clamp((y - 1130) / 560);
          pennellata(c, x, y, 60 + r() * 90, 24, (Math.sin(x * 0.011) > 0 ? 1 : -1) * 1.05 + (r() - 0.5) * 0.6, mix(t(mix("#5b5654", "#cbbd9f", r())), F, v * 0.94), r, 0.5);
        }
        c.restore();
        for (const [x, w, h] of [[420, 210, 170], [2000, 170, 130], [3720, 240, 220], [5180, 260, 240], [5400, 130, 90]]) {
          massoTondo(c, l, { x, y: alto(x) + 44, w, h, seme: x });
          if (x < 4900) alPiede(c, { x, y: alto(x) + 50, w: w * 0.5, h: 10, seme: x }, colore, 34);
        }
        return k;
      },
      vivo: prato.dietro,
    },
  ],
  vivo(pn: Penna, f: Fotogramma) {
    prato.davanti(pn, f);
    // la nuvola sta lì: ci si entra camminando. Banchi larghi, che passano piano
    const { c } = pn;
    const F = TAVOLOZZE[f.fondale].foschia.colore;
    const t = tempoAria(f);
    const r = dado(4613);
    c.save();
    for (let i = 0; i < 20; i++) {
      const x = TAPPE.nuvola.x + (r() - 0.5) * 1700 + Math.sin(t * 0.13 + i) * 90;
      const y = 380 + r() * 1100 + Math.sin(t * 0.1 + i * 2) * 20;
      const R = 420 + r() * 420;
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      const col = mix("#f4f4f2", F, 0.45);
      g.addColorStop(0, rgba(col, 0.32));
      g.addColorStop(0.6, rgba(col, 0.16));
      g.addColorStop(1, rgba(col, 0));
      c.save();
      c.translate(x, y);
      c.scale(R * 1.5, R * 0.62);
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    c.restore();
  },
  aria,
};
