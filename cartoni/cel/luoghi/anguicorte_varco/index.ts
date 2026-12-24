// Il varco sud, col posto di blocco: di qua la città in ombra, di là la Via e il sole (ep11 s03,
// s05, s09, s11-s15). `meteo.piena` porta avanti la riga di luce: 0 tutta ombra, 0.5 taglia il
// varco esattamente a metà, 1 tutto sole.

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, lerp, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { palo, trave } from "../vespro/comune/legni";
import { carico } from "../aperto/comune/carichi";
import { INVERNO, distesa, verde, verso } from "../aperto/comune/distesa";
import { GRIGIA, gelata, mura, selciato } from "../anguicorte/comune/citta";

const W = 5600;
const H = 1800;
export const TERRA = 1350;
export const VANO = { x: 3000, w: 1160, cima: 300, base: 1190 } as const;
/** Il banco del registro: qui sta Tacca con lo stilo. Il piano di pietra è a `y`. */
export const REGISTRO = { x: 2080, y: 1010, w: 460 } as const;
/** La pietra dei due blocchi che lo reggono. */
const SCURA = ["#565059", "#7d7473"] as const;
export const PALO = { x: 3960, cima: 470, y: 1270 } as const;
/** Dove cade la riga di luce sulla pietra, a TERRA. */
export const rigaDiLuce = (piena: number): number => lerp(VANO.x + VANO.w / 2 + 700, VANO.x - VANO.w / 2 - 700, piena);

export const luogo: Luogo = {
  id: "anguicorte_varco",
  misura: { w: W, h: H, cx: 2800, cy: 930, z0: 0.68, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...distesa({ w: W, h: H, or: 800, seme: 29, nubi: 9, verdi: INVERNO, neve: 0.3 }),
    {
      id: "fuori",
      p: 0.6,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        verde(c, l, INVERNO, { da: 0, a: W, alto: (x) => 1000 - 70 * Math.exp(-(((x - 3300) / 900) ** 2)), fondo: 1500, seme: 7201, velo: 0.12, scala: 1.3 });
        // la Via che sale verso sud
        verso(c, l, { da: [3180, 934, 10], a: [2960, 1290, 250], velo: 0.06, seme: 7203 });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 990, h: 130, seme: 7205, forza: 0.7 }),
    },
    {
      id: "mura",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const { x, w, cima, base } = VANO;
        const [x0, x1] = [x - w / 2, x + w / 2];
        mura(c, l, { da: -20, a: W + 20, cima: 110, base, seme: 7207, passo: 640, corso: 58, vani: [[x0, x1]] });
        mura(c, l, { da: x0 - 4, a: x1 + 4, cima: 110, base: cima, seme: 7209, passo: 9000, corso: 64 });
        for (const [a, y, ww, h] of [[x0 - 70, cima - 90, w + 140, 90], [x0 - 70, cima, 70, base - cima], [x1, cima, 70, base - cima]]) {
          c.fillStyle = t(mix(GRIGIA[1], GRIGIA[2], 0.5));
          c.fillRect(a, y, ww, h);
          c.fillStyle = t("#f4f2ea");
          c.fillRect(a, y, ww, 9);
          c.fillStyle = "rgba(40,40,54,.3)";
          c.fillRect(a, y + h - 12, ww, 12);
        }
        selciato(c, l, { da: -20, a: W + 20, alto: () => base, fondo: H, seme: 7211, prima: 24, ultima: 100, gelo: gelata(l) * 0.6 });
        // il banco del registro: una lastra su due blocchi, e le scaglie segnate in fila
        const { x: bx, y: by, w: bw } = REGISTRO;
        const r = dado(7213);
        c.fillStyle = "rgba(30,30,44,.4)";
        c.fillRect(bx - bw / 2 - 10, 1262, bw + 50, 22);
        for (const d of [-1, 1]) {
          const a = bx + d * bw * 0.34 - 46;
          // blocchi scuri e a filo, col contorno: devono staccare dal muro
          c.save();
          c.beginPath();
          c.rect(a, by + 40, 92, 230);
          c.fillStyle = t(SCURA[0]);
          c.fill();
          c.clip();
          for (let i = 0; i < 90; i++) pennellata(c, a + 16 + r() * 60, by + 50 + r() * 210, 50, 14, 0, t(mix(SCURA[0], SCURA[1], r())), r, 0.5);
          c.fillStyle = "rgba(30,28,40,.36)";
          c.fillRect(a, by + 40, 92, 34);
          c.fillRect(a + 66, by + 40, 26, 230);
          c.restore();
          c.strokeStyle = t("#37333a");
          c.lineWidth = 4;
          c.strokeRect(a, by + 40, 92, 230);
        }
        c.fillStyle = t(GRIGIA[1]);
        c.fillRect(bx - bw / 2, by, bw, 52);
        for (let i = 0; i < 100; i++) pennellata(c, bx + (r() - 0.5) * (bw - 60), by + 6 + r() * 40, 60, 9, 0, t(mix(GRIGIA[0], GRIGIA[2], 0.35 + r() * 0.5)), r, 0.5);
        c.fillStyle = t("#f0ede3");
        c.fillRect(bx - bw / 2, by, bw, 9);
        c.strokeStyle = t("#37333a");
        c.lineWidth = 4;
        c.strokeRect(bx - bw / 2, by, bw, 52);
        for (let i = 0; i < 4; i++) {
          c.fillStyle = t("#8d7c60");
          c.fillRect(bx - 190 + i * 74, by - 11, 62, 13);
          c.fillStyle = t("#d9c79f");
          c.fillRect(bx - 190 + i * 74, by - 11, 62, 5);
        }
        palo(c, l, PALO.x, PALO.cima, PALO.y, 38, r, -5);
        trave(c, l, [PALO.x - 95, PALO.cima + 12], [PALO.x + 95, PALO.cima + 15], 26, 0.6, r);
        carico(c, l, { x: 700, y: 1262, che: "sacchi", seme: 7215, gelo: gelata(l) });
        carico(c, l, { x: 4800, y: 1262, che: "balle", seme: 7217, gelo: gelata(l) });
        return k;
      },
      vivo({ c }: Penna, f: Fotogramma) {
        const x = rigaDiLuce(clamp(f.meteo.piena ?? 0.5));
        const T = TAVOLOZZE[f.fondale];
        const pen = 0.42;
        const giu = (y: number) => x - (y - TERRA) * pen;
        // a sinistra della riga l'ombra delle mura, a destra il sole basso
        const lato = (d: -1 | 1) => {
          c.beginPath();
          c.moveTo(giu(VANO.base), VANO.base);
          c.lineTo(giu(H), H);
          c.lineTo(d < 0 ? -400 : W + 400, H);
          c.lineTo(d < 0 ? -400 : W + 400, VANO.base);
          c.closePath();
        };
        c.save();
        c.fillStyle = "rgba(38,40,66,.44)";
        lato(-1);
        c.fill();
        c.globalCompositeOperation = "soft-light";
        c.fillStyle = rgba(mix(T.riflesso, "#ffe2a4", 0.7), 0.62);
        lato(1);
        c.fill();
        c.globalCompositeOperation = "source-over";
        c.strokeStyle = rgba(mix(T.riflesso, "#fff2cf", 0.6), 0.75);
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(giu(VANO.base), VANO.base);
        c.lineTo(giu(H), H);
        c.stroke();
        c.restore();
      },
    },
  ],
  aria,
};
