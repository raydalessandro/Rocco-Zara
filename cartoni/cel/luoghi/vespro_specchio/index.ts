// Lo specchio: l'acqua ferma che riempie il quadro, vista dal bordo delle assi. Dentro, capovolti
// e netti, il cielo con le sue nuvole e le canne. Chi si sporge ci mette il suo riflesso (ep02, ep03).

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { TAU, clamp, dado, lerp, mix } from "../../motore/numeri";
import { pennellata, sfuma } from "../../motore/pittura";
import { type Canneto, canneto, folto } from "../../attrezzi/mondo/canne";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../attrezzi/mondo/vento";
import { acquaVespro } from "../vespro/comune/acqua";

const W = 3600;
const H = 1800;
/** Il bordo delle assi, in alto: le zampe stanno qui, e il riflesso si capovolge su questa quota. */
export const BORDO = 470;
/** L'orlo di là del pontile. */
const LONTANO = 330;
/** Le canne viste nell'acqua: si disegnano dritte su un foglio, e il foglio si capovolge. */
const CANNE: readonly Canneto[] = [
  { da: 0, a: 980, y: [0, 40], h: [420, 760], n: 170, seme: 1601, fitto: (x) => clamp((980 - x) / 420) },
  { da: 2620, a: W, y: [0, 40], h: [380, 700], n: 170, seme: 1603, fitto: (x) => clamp((x - 2620) / 420) },
];

export const luogo: Luogo = {
  id: "vespro_specchio",
  misura: { w: W, h: H, cx: 1800, cy: 940, z0: 0.72, zMin: 0.68 },
  terra: () => BORDO,
  strati: [
    {
      id: "cielo",
      p: 0.35,
      dipingi(l, n) {
        const k = tela(W, H);
        const c = contesto(k);
        c.save();
        c.translate(0, H);
        c.scale(1, -1);
        // il cielo sta dentro l'acqua: capovolto, e un po' più spento di quello vero
        c.drawImage(dipingiCielo(l, { w: W, h: H, or: 1500 }), 0, 0, W, H);
        c.drawImage(dipingiNuvole(l, n + 6, { w: W, h: H, or: 1400 }), 0, 0, W, H);
        c.restore();
        const S = acquaVespro(l);
        const g = c.createLinearGradient(0, 0, 0, H);
        for (const v of [0, 0.4, 0.75, 1]) g.addColorStop(v, sfuma(S, lerp(0.35, 1, v)));
        c.globalAlpha = 0.42;
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);
        return k;
      },
    },
    {
      id: "canne",
      p: 0.8,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        c.save();
        c.translate(0, BORDO - 30);
        c.scale(1, -1);
        c.globalAlpha = 0.8;
        for (const K of CANNE) folto(c, l, K);
        c.restore();
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        const { c } = pn;
        c.save();
        c.translate(0, BORDO - 30);
        c.scale(1, -1);
        c.globalAlpha = 0.85;
        for (const K of CANNE) canneto(pn, f, K);
        c.restore();
      },
    },
    {
      id: "acqua",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const r = dado(1607);
        const T = TAVOLOZZE[l];
        const t = tono(l);
        // la pelle dell'acqua: poche pennellate larghe, più rade in mezzo dove ci si specchia
        for (let i = 0; i < 900; i++) {
          const x = r() * W;
          const v = r();
          const mezzo = clamp(Math.abs(x - 1800) / 900);
          pennellata(c, x, lerp(BORDO, H, v), 120 + r() * 260, 5 + 9 * v, (r() - 0.5) * 0.03, r() < 0.5 ? T.riflesso : T.acqua[2][1], r, 0.05 + 0.13 * mezzo);
        }
        // l'ombra delle assi sull'acqua
        const g = c.createLinearGradient(0, BORDO, 0, BORDO + 190);
        g.addColorStop(0, "rgba(34,38,44,.62)");
        g.addColorStop(1, "rgba(34,38,44,0)");
        c.fillStyle = g;
        c.fillRect(0, BORDO, W, 190);
        // di là dal pontile l'acqua continua, chiara e lontana
        for (let i = 0; i < 260; i++) {
          const v = r();
          pennellata(c, r() * W, LONTANO * v, 120 + r() * 220, 3 + 4 * v, 0, r() < 0.6 ? T.riflesso : T.acqua[2][1], r, 0.22);
        }
        const q = c.createLinearGradient(0, LONTANO - 60, 0, LONTANO);
        q.addColorStop(0, "rgba(34,38,44,0)");
        q.addColorStop(1, "rgba(34,38,44,.34)");
        c.fillStyle = q;
        c.fillRect(0, LONTANO - 60, W, 60);
        // le assi di traverso, viste da poco sopra: si stringono andando in là
        const fuga = (x: number) => 1800 + (x - 1800) * 0.93;
        c.fillStyle = t("#3b2f28");
        c.fillRect(0, LONTANO + 4, W, BORDO - LONTANO - 8);
        for (let x = -160; x < W + 160; ) {
          const w = 70 + r() * 34;
          const sb = (r() - 0.5) * 5;
          const k0 = r();
          c.save();
          c.beginPath();
          c.moveTo(fuga(x), LONTANO + sb);
          c.lineTo(fuga(x + w) - 4, LONTANO + sb);
          c.lineTo(x + w - 5, BORDO - 26 + sb);
          c.lineTo(x, BORDO - 26 + sb);
          c.closePath();
          c.fillStyle = t(mix("#8a6f55", "#b39570", k0));
          c.fill();
          c.clip();
          for (let i = 0; i < 22; i++) {
            const v = r();
            const px = x + 6 + r() * (w - 14);
            pennellata(c, lerp(fuga(px), px, v), lerp(LONTANO, BORDO - 26, v), 60 + r() * 50, 5, Math.PI / 2 + Math.atan((fuga(px) - px) / (BORDO - LONTANO)), t(mix("#6d5642", "#cfb18a", r())), r, 0.4);
          }
          c.restore();
          // la testa dell'asse
          c.fillStyle = t(mix("#5a4636", "#7a614b", r()));
          c.fillRect(x, BORDO - 28 + sb, w - 5, 24);
          x += w;
        }
        // la trave che le regge, e i pali che escono di un palmo oltre il piano
        c.fillStyle = t("#54422f");
        c.fillRect(0, BORDO - 5, W, 14);
        for (let i = 0; i < 60; i++) pennellata(c, r() * W, BORDO + 1 + r() * 6, 160, 4, 0, t(mix("#4a3929", "#9b7c5c", r())), r, 0.5);
        return k;
      },
      vivo(pn: Penna, f: Fotogramma) {
        // l'acqua ferma respira appena: fili di luce che scivolano, più rari in mezzo
        const { c } = pn;
        const t = tempoAria(f);
        const r = dado(1613);
        c.save();
        c.strokeStyle = TAVOLOZZE[f.fondale].riflesso;
        c.lineCap = "round";
        for (let i = 0; i < 90; i++) {
          const v = r();
          const x = ((r() * W + t * (5 + 9 * r())) % W);
          const fase = r() * TAU;
          const l = 40 + 150 * r();
          c.globalAlpha = 0.32 * Math.max(0, Math.sin(t * (0.35 + r() * 0.4) + fase)) * (0.35 + 0.65 * clamp(Math.abs(x - 1800) / 800));
          c.lineWidth = 1.6 + 2.6 * v;
          const y = lerp(BORDO + 40, H - 20, v);
          c.beginPath();
          c.moveTo(x - l, y);
          c.quadraticCurveTo(x, y + 5 * Math.sin(t + fase), x + l, y);
          c.stroke();
        }
        c.restore();
      },
    },
  ],
  aria,
};
