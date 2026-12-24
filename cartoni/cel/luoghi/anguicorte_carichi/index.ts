// Il campo dei carichi: file di merci bianche di gelo dentro le mura, e un telo azzurro con due
// clandestini sotto (ep11 s01-s02).

import type { Luogo } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, clamp, curva, dado, lerp, mix } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { carico } from "../aperto/comune/carichi";
import { INVERNO, distesa } from "../aperto/comune/distesa";
import { gelata, mura, palazzo, profiloDiCitta, selciato } from "../anguicorte/comune/citta";

const W = 5400;
const H = 1800;
export const TERRA = 1340;
/** Il telo: sotto ci stanno in due. `falda` è lo spiraglio da cui si guarda fuori. */
export const TELO = { x: 2700, y: 1330, w: 1280, h: 600, falda: [2330, 1120] } as const;

export const luogo: Luogo = {
  id: "anguicorte_carichi",
  misura: { w: W, h: H, cx: 2700, cy: 920, z0: 0.68, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...distesa({ w: W, h: H, or: 900, seme: 23, nubi: 7, verdi: INVERNO }),
    {
      id: "tetti",
      p: 0.5,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        profiloDiCitta(c, l, { x: 3300, y: 1040, w: 4600, h: 860, seme: 6701, velo: 0.26 });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 940, h: 200, seme: 6703, forza: 0.9 }),
    },
    {
      id: "campo",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const F = TAVOLOZZE[l].foschia.colore;
        const g = gelata(l);
        for (const [x, w, h] of [[420, 700, 640], [4900, 760, 700]]) palazzo(c, l, { x, y: 1170, w, h, seme: 6705 + x, piani: 3, rango: 0.2 });
        mura(c, l, { da: 770, a: 4520, cima: 760, base: 1180, seme: 6707, passo: 620, corso: 52 });
        selciato(c, l, { da: -20, a: W + 20, alto: () => 1172, fondo: H, seme: 6709, prima: 22, ultima: 94, gelo: g });
        (["balle", "sacchi", "corde", "balle", "sacchi", "balle"] as const).forEach((che, i) => carico(c, l, { x: [980, 1560, 2060, 3440, 3960, 4520][i], y: 1216, che, seme: 6711 + i * 9, s: 0.9, gelo: g }));
        carico(c, l, { x: 1300, y: 1420, che: "sacchi", seme: 6713, s: 1.1, gelo: g });
        carico(c, l, { x: 4180, y: 1420, che: "balle", seme: 6715, s: 1.15, gelo: g });
        // il telo: gobbo, tirato da due corde, azzurro di gelo
        const { x, y, w, h } = TELO;
        const r = dado(6717);
        const su: P[] = [[-0.5, 0], [-0.47, -0.42], [-0.33, -0.82], [-0.14, -0.95], [0.02, -0.88], [0.17, -0.98], [0.36, -0.76], [0.47, -0.36], [0.52, 0]];
        const bordo: P[] = [[0.4, 0.05], [0.24, -0.01], [0.08, 0.06], [-0.1, 0.01], [-0.24, 0.05], [-0.36, -0.01]];
        const f = new Path2D();
        curva([...su, ...bordo].map(([a, b]): P => [x + a * w, y + b * h]), 5, true).forEach((q, i) => (i ? f.lineTo(q[0], q[1]) : f.moveTo(q[0], q[1])));
        f.closePath();
        c.fillStyle = "rgba(40,44,66,.34)";
        c.beginPath();
        c.ellipse(x, y + 14, w * 0.58, 44, 0, 0, 7);
        c.fill();
        c.fillStyle = t("#7d95b3");
        c.fill(f);
        c.save();
        c.clip(f);
        for (let i = 0; i < 3600; i++) {
          const u = r() * 1.1 - 0.55;
          const v = r();
          const piega = Math.sin(u * 26 + Math.sin(v * 3 + u * 5) * 1.1);
          pennellata(c, x + u * w, y - v * h * 1.02, 70 + r() * 60, 15, Math.PI / 2 - u * 1.1 * v, t(mix("#5d7597", "#c9d9ea", clamp(0.42 + piega * 0.3 + (v - 0.4) * 0.35 + (r() - 0.5) * 0.2))), r, 0.5);
        }
        if (g) for (let i = 0; i < 420; i++) {
          const u = r() * 1.0 - 0.5;
          pennellata(c, x + u * w, y - h * (0.96 - 1.5 * u * u) + r() * r() * 190, 60 + r() * 60, 10, u * 1.6, mix(t("#f6fafd"), F, 0.08), r, 0.7);
        }
        c.restore();
        for (const u of [-0.22, 0.24]) {
          c.strokeStyle = t("#8a7350");
          c.lineWidth = 11;
          c.beginPath();
          c.moveTo(x + u * w, y - h * 0.9);
          c.quadraticCurveTo(x + u * w * 1.3, y - h * 0.4, x + u * w * 1.16, y + 10);
          c.stroke();
        }
        // lo spiraglio, buio
        const [fx, fy] = TELO.falda;
        c.fillStyle = t("#273043");
        c.beginPath();
        c.moveTo(fx - 130, fy + 20);
        c.quadraticCurveTo(fx, fy - 64, fx + 150, fy + 4);
        c.quadraticCurveTo(fx + 10, fy + 52, fx - 130, fy + 20);
        c.fill();
        pennellata(c, fx + 6, fy - 36, 260, 14, lerp(-0.1, 0, 0.5), t("#d8e5f1"), r, 0.8);
        return k;
      },
    },
  ],
  aria,
};
