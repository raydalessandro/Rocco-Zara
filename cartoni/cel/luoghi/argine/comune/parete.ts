// L'argine da vicino: un pezzo di parete, a pietre grandi come una porta. Le chiavi agganciate,
// il vuoto della chiave madre, il segno del corno murato, e i danni vecchi col loro nome.

import type { Luogo, NomeLuce, Penna, Fotogramma } from "../../../motore/contratti";
import { contesto, pennino, tela } from "../../../motore/inchiostro";
import { type P, clamp, curva, dado, mix } from "../../../motore/numeri";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { aria } from "../../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../../attrezzi/mondo/vento";
import { chiarore } from "../../forterocca/comune/fuochi";
import { CALCE, blocco, cordoncino, eNotte, muro } from "../../forterocca/comune/pietra";
import { neve } from "../../neve_antica/comune/neve";
import { chiave, uncino } from "./diga";

type C = CanvasRenderingContext2D;
const W = 4400;
const H = 1800;
export const TERRA = 1420;
/** La bocca del vuoto e la sua grandezza: uncino(SCALA) con l'origine qui. */
export const VUOTO = { x: 2700, y: 860, s: 2.3 } as const;
/** Due chiavi agganciate di traverso, come devono stare (s03). */
export const AGGANCIO = { x: 1300, y: 860, s: 1.9 } as const;
export const MORSO = { x: 1500, y: 800 } as const;
export const UNGHIATA = { x: 2900, y: 760 } as const;
type Quale = "chiave" | "dente" | "vecchio";

function solco(c: C, l: NomeLuce, Q: P[], g: number): void {
  const t = tono(l);
  for (const [col, w, dy] of [["#3f3b3d", 1, 0], ["#6a625b", 0.6, 0.16]] as const) {
    c.fillStyle = t(col);
    c.fill(pennino(Q.map(([x, y]) => [x, y + g * dy]), g * w, [0.3, 0.1])!);
  }
  c.save();
  c.globalAlpha = 0.75;
  c.fillStyle = t("#fbf1d8");
  c.fill(pennino(Q.map(([x, y]) => [x + g * 0.42, y + g * 0.36]), g * 0.22, [0.2, 0.1])!);
  c.restore();
}
export function creaParete(o: { id: string; quale: Quale }): Luogo {
  const { quale } = o;
  const NODI: [number, number, number, number][] = quale === "vecchio" ? [[MORSO.x + 330, 640, 230, 4111], [UNGHIATA.x + 330, 600, 250, 4113]] : quale === "dente" ? [[VUOTO.x + 150, VUOTO.y - 170, 250, 4115]] : [[AGGANCIO.x - 640, 700, 210, 4117]];
  return {
    id: o.id,
    misura: { w: W, h: H, cx: 2200, cy: 860, z0: 0.72, zMin: 0.61 },
    terra: () => TERRA,
    strati: [
      {
        id: "parete",
        p: 1,
        dipingi(l) {
          const k = tela(W, H);
          const c = contesto(k);
          const r = dado(4101);
          muro(c, l, { da: -60, a: W + 60, alto: () => -80, fondo: 1330, corso: 300, seme: quale === "vecchio" ? 4103 : 4105, vecchio: quale === "vecchio" ? 1 : 0.7, gelo: 0.8, tinta: quale === "vecchio" ? ["#66625f", "#9a9182", "#d5cab0"] : undefined });
          const madre = { tinta: ["#7a736c", "#b3a994", "#eadfc4"] as const, gelo: 0.5 };
          if (quale === "vecchio") {
            for (const q of [MORSO, UNGHIATA]) blocco(c, l, [[q.x - 420, q.y - 250], [q.x + 420, q.y - 250], [q.x + 420, q.y + 230], [q.x - 420, q.y + 230]], r, madre);
            // il morso: due archi di denti
            for (const [d, n, R] of [[-1, 9, 190], [1, 8, 170]] as const)
              for (let i = 0; i < n; i++) {
                const a = Math.PI * (0.14 + (0.72 * i) / (n - 1));
                const [x, y] = [MORSO.x + Math.cos(a) * R, MORSO.y + d * (46 + Math.sin(a) * R * 0.5)];
                const g = i === 1 || i === n - 2 ? 34 : 22;
                solco(c, l, curva([[x, y - g * d * 0.9], [x + (r() - 0.5) * 6, y], [x + (r() - 0.5) * 8, y + g * d * 1.2]], 6), g);
              }
            // l'unghiata: quattro solchi insieme
            for (let i = 0; i < 4; i++) solco(c, l, curva([[UNGHIATA.x - 170 + i * 104, UNGHIATA.y - 170 + i * 16], [UNGHIATA.x - 200 + i * 104, UNGHIATA.y], [UNGHIATA.x - 270 + i * 104, UNGHIATA.y + 170 - i * 22]], 12), 30 - Math.abs(i - 1.4) * 4);
          } else {
            const [A, V] = [AGGANCIO, VUOTO];
            blocco(c, l, [[V.x - 820, 270], [V.x, 270], [V.x, 1310], [V.x - 820, 1310]], r, madre);
            blocco(c, l, [[A.x - 460, 300], [A.x, 300], [A.x, 1310], [A.x - 460, 1310]], r, madre);
            blocco(c, l, [[A.x + 8, 270], [A.x + 560, 270], [A.x + 560, 1310], [A.x + 8, 1310]], r, madre);
            chiave(c, l, A.x, A.y, A.s, 4107);
            chiave(c, l, A.x, A.y, A.s, 4109, true);
            if (quale === "chiave") {
              // di là dal vuoto non c'è più niente: il buio della breccia
              const g = c.createLinearGradient(V.x, 0, V.x + 900, 0);
              g.addColorStop(0, "rgba(28,32,46,.92)");
              g.addColorStop(1, "rgba(28,32,46,.62)");
              c.fillStyle = g;
              c.fillRect(V.x + 6, -80, 1100, 1420);
              chiave(c, l, V.x, V.y, V.s, 4119, false, true);
            } else {
              // le pietre nuove attorno al segno, che è rimasto
              muro(c, l, { da: V.x + 6, a: V.x + 1120, alto: () => -80, fondo: 1330, corso: 270, seme: 4121, vecchio: 0.4, gelo: 0.3, tinta: CALCE });
              const t = tono(l);
              c.save();
              c.translate(V.x, V.y);
              const f = uncino(V.s * 0.86);
              c.fillStyle = t("#5d5650");
              c.fill(f);
              c.save();
              c.clip(f);
              c.translate(16, 18);
              c.fillStyle = t("#8b8172");
              c.fill(f);
              c.restore();
              c.strokeStyle = t("#fdf3da");
              c.globalAlpha = 0.85;
              c.lineWidth = 5;
              c.stroke(f);
              c.restore();
            }
          }
          neve(c, l, { da: 0, a: W, alto: (x) => 1316 + Math.sin(x * 0.006) * 8, fondo: H, seme: 4123 });
          return k;
        },
        vivo(pn: Penna, f: Fotogramma) {
          const { c } = pn;
          const t = tempoAria(f);
          for (const [x, y, L, s] of NODI) cordoncino(c, f.fondale, x, y, L, s, Math.sin(t * 1.4 + s) * L * (0.02 + 0.16 * f.meteo.vento));
          if (quale === "chiave") {
            // l'acqua che passa di là: fili chiari nel buio
            const piena = clamp(f.meteo.piena ?? 0);
            const r = dado(4125);
            c.save();
            c.lineCap = "round";
            c.strokeStyle = mix("#e8f2f4", TAVOLOZZE[f.fondale].riflesso, 0.4);
            for (let i = 0; i < 10 + piena * 120; i++) {
              const v = (t * (0.5 + r() * 0.3) + r()) % 1;
              const x = VUOTO.x + 420 + (r() - 0.5) * (40 + 760 * piena);
              c.globalAlpha = 0.6 * Math.sin(v * Math.PI);
              c.lineWidth = 3 + r() * (3 + 8 * piena);
              c.beginPath();
              c.moveTo(x, 240 + v * 980);
              c.lineTo(x + 6, 240 + v * 980 + 90 + 90 * v);
              c.stroke();
            }
            c.restore();
          }
          // di notte, il caldo delle torce che stanno fuori quadro
          if (eNotte(f.fondale)) for (const x of [700, 3500]) chiarore(c, x, 700, 1300, 0.42 + 0.03 * Math.sin(t * 1.7 + x));
        },
      },
    ],
    aria,
  };
}
