// Sotto il telo: buio azzurro, e dalle fessure lame di luce ferme (ep11 s01-s02). Le fessure sono
// buchi veri: chi passa fuori si mette nel piano "lontano" e si vede solo da lì.

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { dipingiCielo } from "../../attrezzi/mondo/cieli";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { palazzo, profiloDiCitta, selciato } from "../anguicorte/comune/citta";

const W = 3800;
const H = 1800;
export const TERRA = 1420;
/** Le fessure: centro, larghezza, altezza, pendenza. */
export const FESSURE = [[1130, 800, 300, 46, -0.16], [1960, 690, 420, 60, 0.06], [2780, 830, 280, 40, 0.2]] as const;
const taglio = (c: CanvasRenderingContext2D, [x, y, w, h, a]: (typeof FESSURE)[number], g = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(-w / 2 - g, 0);
  c.quadraticCurveTo(-w * 0.1, -h - g, w / 2 + g, -h * 0.1);
  c.quadraticCurveTo(w * 0.1, h * 0.8 + g, -w / 2 - g, 0);
  c.fill();
  c.restore();
};

export const luogo: Luogo = {
  id: "anguicorte_telo",
  misura: { w: W, h: H, cx: 1950, cy: 980, z0: 0.72, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    { id: "cielo", p: 0.4, dipingi: (l) => dipingiCielo(l, { w: W, h: H, or: 800 }) },
    {
      id: "fuori",
      p: 0.6,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        profiloDiCitta(c, l, { x: 1900, y: 800, w: 3800, h: 560, seme: 6801, velo: 0.35 });
        for (const x of [700, 1500, 2500, 3300]) palazzo(c, l, { x, y: 880, w: 460, h: 330, seme: 6803 + x, piani: 2, rango: 0.3, porta: 80 });
        selciato(c, l, { da: -20, a: W + 20, alto: () => 860, fondo: 1500, seme: 6805, prima: 16, ultima: 50, gelo: 0.8 });
        return k;
      },
    },
    {
      id: "telo",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(6807);
        c.fillStyle = t("#34445f");
        c.fillRect(0, 0, W, H);
        for (let i = 0; i < 7600; i++) {
          const x = r() * W;
          const y = r() * 1420;
          const piega = Math.sin(x * 0.011 + Math.sin(y * 0.004) * 1.6);
          let lume = 0;
          for (const q of FESSURE) lume = Math.max(lume, clamp(1 - Math.hypot((x - q[0]) / 1.5, y - q[1]) / 380));
          pennellata(c, x, y, 110 + r() * 90, 22, Math.PI / 2 + (x - W / 2) * 0.0003, t(mix(mix("#26324a", "#4f6688", clamp(0.45 + piega * 0.34 + (r() - 0.5) * 0.2)), "#90aeca", lume * 0.55)), r, 0.5);
        }
        // per terra: pietra al buio, e paglia delle balle
        c.save();
        c.beginPath();
        c.rect(0, 1240, W, H);
        c.clip();
        selciato(c, l, { da: -20, a: W + 20, alto: () => 1240, fondo: H, seme: 6809, prima: 40, ultima: 110, tinta: ["#2b303d", "#454b5b", "#6b7180"] });
        c.restore();
        const g = c.createLinearGradient(0, 1140, 0, 1330);
        g.addColorStop(0, "rgba(22,28,42,0)");
        g.addColorStop(0.5, "rgba(22,28,42,.75)");
        g.addColorStop(1, "rgba(22,28,42,0)");
        c.fillStyle = g;
        c.fillRect(0, 1140, W, 190);
        // le lame di luce sulla pietra
        for (const [x, , w] of FESSURE) {
          c.fillStyle = rgba(mix(TAVOLOZZE[l].riflesso, "#dfeaf4", 0.5), 0.3);
          c.beginPath();
          c.moveTo(x - w * 0.2 + 120, 1330);
          c.lineTo(x + w * 0.3 + 120, 1322);
          c.lineTo(x + w * 0.75 + 260, 1600);
          c.lineTo(x - w * 0.1 + 260, 1620);
          c.fill();
        }
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = "#000000";
        for (const q of FESSURE) taglio(c, q);
        c.globalCompositeOperation = "source-over";
        // l'orlo sfilacciato, con la brina
        for (const [x, y, w, h, a] of FESSURE) for (let i = 0; i < 60; i++) {
          const u = r() - 0.5;
          const su = r() < 0.5 ? -1 : 0.62;
          const dy = su * h * (0.5 - 1.7 * u * u);
          pennellata(c, x + u * w * Math.cos(a) - dy * Math.sin(a), y + dy * Math.cos(a) + u * w * Math.sin(a), 34, 5, a, t("#e6eff8"), r, 0.5);
        }
        return k;
      },
    },
  ],
  vivo({ c }: Penna, f: Fotogramma) {
    // la luce entra a lame: si vede appena, e non lampeggia
    const col = mix(TAVOLOZZE[f.fondale].riflesso, "#eaf2fa", 0.5);
    c.save();
    c.globalCompositeOperation = "screen";
    for (const [x, y, w] of FESSURE) {
      const g = c.createLinearGradient(0, y, 0, 1520);
      g.addColorStop(0, rgba(col, 0.2));
      g.addColorStop(1, rgba(col, 0.02));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - w * 0.42, y);
      c.lineTo(x + w * 0.42, y);
      c.lineTo(x + w * 0.75 + 260, 1600);
      c.lineTo(x - w * 0.1 + 260, 1620);
      c.fill();
    }
    c.restore();
  },
};
