// La Via dritta in mezzo al verde: vuota, col crocevia, e di sera col campo della carovana (ep09).

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { dado, lerp, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { ciuffi } from "../../../attrezzi/mondo/ciuffi";
import { stendiErba } from "../../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { aria } from "../../../attrezzi/mondo/tempesta";
import { trave } from "../../vespro/comune/legni";
import { massoTondo } from "../../vespro/comune/sassi";
import { faville, fiamma } from "../../forterocca/comune/fuochi";
import { eNotte } from "../../forterocca/comune/pietra";
import { carico } from "./carichi";
import { type Riga, PRIMAVERA, distesa, riga, verde, verso, via } from "./distesa";

const W = 6400;
const H = 1800;
const OR = 760;
/** Chi cammina sulla Via ha le zampe qui; il fosso, dove lavorano i buoi, sta appena dietro. */
export const TERRA = 1360;
export const FOSSO = { y: 1150, da: 0, a: W } as const;
/** I tre carichi in fila: il terzo è quello delle corde. */
export const CARICHI = [{ x: 1900, y: 1240 }, { x: 2900, y: 1244 }, { x: 4300, y: 1240 }] as const;
/** Il fuoco del campo, e fino a dove arriva la sua luce: oltre, è buio. */
export const FUOCO = { x: 3200, y: 1390, h: 210, luce: 1150 } as const;
const VIE: readonly Riga[] = [[-100, 60, 3, W + 100, 40, 2.4], [-100, 250, 9, W + 100, 190, 8], [900, 0, 0.6, 2700, 640, 30], [5600, 0, 0.6, 4200, 640, 26]];

/** L'acqua del fosso: una riga di cielo tra due sponde tagliate. */
function fosso(c: CanvasRenderingContext2D, l: NomeLuce): void {
  const t = tono(l);
  const r = dado(5101);
  c.fillStyle = t("#6c5a42");
  c.fillRect(0, FOSSO.y - 16, W, 50);
  c.fillStyle = mix(TAVOLOZZE[l].riflesso, t("#6d93a0"), 0.5);
  c.fillRect(0, FOSSO.y + 2, W, 18);
  for (let i = 0; i < 900; i++) {
    const sopra = r() < 0.5;
    pennellata(c, r() * W, FOSSO.y + (sopra ? -8 : 27) + (r() - 0.5) * 12, 60, 8, 0, t(mix("#5c4a36", "#a48a62", r())), r, 0.6);
  }
  for (let i = 0; i < 240; i++) pennellata(c, r() * W, FOSSO.y + 5 + r() * 12, 70 + r() * 80, 2.5, 0, TAVOLOZZE[l].riflesso, r, 0.5);
}

export function creaVia(o: { id: string; crocevia?: boolean; campo?: boolean; carichi?: boolean }): Luogo {
  const alto = () => 1110;
  const traversa = o.crocevia ? 3500 : -9999;
  const libero = (x: number, y: number) => (y > 1190 && y < 1540) || (y > FOSSO.y - 24 && y < FOSSO.y + 40 && !o.campo) || (o.crocevia === true && Math.abs(x - traversa + (y - 1300) * 0.5) < 330) || (o.campo === true && Math.hypot((x - FUOCO.x) / 5, y - FUOCO.y) < 90);
  const erba = prateria(W, PRIMAVERA, { da: 0, a: W, alto, fondo: 1790, fitto: 13, h: [18, 52], seme: 5103, libero, fiori: { quanti: 0.06, colori: ["#fff6e0", "#f2cf4e", "#e9b64c"] } });
  return {
    id: o.id,
    misura: { w: W, h: H, cx: 3200, cy: 900, z0: 0.66, zMin: 0.61 },
    terra: () => TERRA,
    suolo: erbaTranne(libero),
    strati: [
      ...distesa({ w: W, h: H, or: OR, seme: 3, nubi: 3, vie: VIE, mandrie: true }),
      {
        id: "mezzo",
        p: 0.55,
        dipingi(l) {
          const k = tela(W, H);
          const c = contesto(k);
          verde(c, l, PRIMAVERA, { da: 0, a: W, alto: (x) => 1000 + Math.sin(x * 0.0015) * 10, fondo: 1420, seme: 5105, velo: 0.14, scala: 1.3 });
          riga(c, l, [-20, 1064, 12, W + 20, 1056, 12], 0.12, 5107);
          return k;
        },
      },
      {
        id: "via",
        p: 1,
        dipingi(l) {
          const k = tela(W, H);
          const c = contesto(k);
          stendiErba(c, { w: W, h: H, alto, colore: colorePrato(l, W, PRIMAVERA), seme: 5109 });
          if (!o.campo) fosso(c, l);
          if (o.crocevia) {
            verso(c, l, { da: [traversa + 150, 1112, 130], a: [traversa - 300, H + 10, 330], velo: 0, seme: 5111 });
          }
          via(c, l, { da: 0, a: W, alto: 1210, fondo: 1520, seme: 5113 });
          if (o.carichi) CARICHI.forEach((q, i) => carico(c, l, { ...q, che: (["sacchi", "balle", "corde"] as const)[i], seme: 5115 + i * 9 }));
          if (o.campo) {
            const r = dado(5117);
            const q = FUOCO;
            c.fillStyle = "rgba(40,34,38,.45)";
            c.beginPath();
            c.ellipse(q.x, q.y + 8, 190, 34, 0, 0, 7);
            c.fill();
            for (let i = 0; i < 6; i++) trave(c, l, [q.x - 120 + r() * 30, q.y + 10 - (i % 3) * 18], [q.x + 120 - r() * 30, q.y - 6 + ((i * 2) % 3) * 11], 24, 0.26, r);
            for (let i = 0; i < 8; i++) massoTondo(c, l, { x: q.x + Math.cos((i / 8) * 6.28) * 200, y: q.y + 26 + Math.sin((i / 8) * 6.28) * 32, w: 44 + r() * 14, h: 36 + r() * 12, seme: 5119 + i });
          }
          return k;
        },
        vivo(pn: Penna, f: Fotogramma) {
          erba.dietro(pn, f);
          if (!o.campo || !(eNotte(f.fondale) || f.fondale === "tramonto")) return;
          const q = FUOCO;
          const k = 1 - 0.8 * (f.meteo.piena ?? 0);
          fiamma(pn, f, { x: q.x, y: q.y, h: q.h, seme: 21, lume: 6, forza: k });
          for (const d of [-1, 1]) fiamma(pn, f, { x: q.x + d * 56, y: q.y + 4, h: q.h * lerp(0.5, 0.6, (d + 1) / 2), seme: 23 + d, lume: 0, forza: k });
          faville(pn, f, { x: q.x, y: q.y - 110, alto: 560, largo: 110, n: Math.round(14 * k), seme: 5121 });
        },
      },
    ],
    vivo: erba.davanti,
    aria,
    primoPiano: ciuffi(["#4d6a35", "#8aa250", "#cbd07a"], 51),
  };
}
