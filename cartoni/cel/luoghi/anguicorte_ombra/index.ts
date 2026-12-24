// L'ombra sotto la loggia: qui Aspide incide le sue scaglie di cera. Sul ripiano ce n'è già una fila
// lunga (ep11 s06, s20). I nomi non si leggono: sono solo graffi.

import type { Luogo, NomeLuce } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { dado, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { gelata, muraglia, palazzo, selciato } from "../anguicorte/comune/citta";
import { INVERNO, distesa } from "../aperto/comune/distesa";

const W = 4200;
const H = 1800;
export const TERRA = 1380;
/** Il ripiano di pietra: il suo filo, e dove va la prossima scaglia. */
export const RIPIANO = { da: 900, a: 2500, y: 1010 } as const;
export const PROSSIMA = { x: 2130, y: 1004 } as const;

/** Una scaglia di cera, appoggiata al muro: larga in alto, a punta in basso. `y` è la punta. */
export function scaglia(c: CanvasRenderingContext2D, l: NomeLuce, x: number, y: number, s: number, ang: number, seme: number): void {
  const t = tono(l);
  const r = dado(seme);
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  const f = (k: number, dx: number) => {
    c.beginPath();
    c.moveTo(dx, -4 * s * k);
    c.bezierCurveTo(dx - 46 * s * k, -34 * s, dx - 50 * s * k, -84 * s, dx - 26 * s * k, -104 * s * (0.94 + k * 0.06));
    c.quadraticCurveTo(dx, -116 * s * (0.94 + k * 0.06), dx + 26 * s * k, -104 * s * (0.94 + k * 0.06));
    c.bezierCurveTo(dx + 50 * s * k, -84 * s, dx + 46 * s * k, -34 * s, dx, -4 * s * k);
    c.fill();
  };
  c.fillStyle = "rgba(14,14,26,.45)";
  f(1.05, 9);
  c.fillStyle = t("#8f8674");
  f(1, 0);
  c.fillStyle = t(mix("#c9bea2", "#e6dcc2", r()));
  f(0.88, -3);
  c.strokeStyle = t("#857a66");
  c.lineWidth = 2.4 * s;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    const [u, v] = [(-20 + j * 12 + r() * 4) * s, (-84 + i * 19) * s];
    c.beginPath();
    c.moveTo(u, v);
    c.lineTo(u + (r() * 8 - 3) * s, v + (5 + r() * 5) * s);
    c.stroke();
  }
  c.restore();
}
export const luogo: Luogo = {
  id: "anguicorte_ombra",
  misura: { w: W, h: H, cx: 2000, cy: 960, z0: 0.76, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...distesa({ w: W, h: H, or: 900, seme: 27, nubi: 3, verdi: INVERNO }),
    {
      id: "fuori",
      p: 0.7,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        for (const [x, w, h] of [[2700, 700, 700], [3390, 690, 780], [4070, 680, 660]]) palazzo(c, l, { x, y: 1130, w, h, seme: 7101 + x, piani: 4, rango: 0.45, porta: 150 });
        selciato(c, l, { da: 1500, a: W + 20, alto: () => 1120, fondo: 1700, seme: 7103, prima: 20, ultima: 70, gelo: gelata(l) * 0.5 });
        return k;
      },
    },
    {
      id: "ombra",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        const r = dado(7105);
        const T: [string, string, string] = ["#32333f", "#4a4c5a", "#676976"];
        selciato(c, l, { da: -20, a: W + 20, alto: () => 1210, fondo: H, seme: 7107, prima: 34, ultima: 104, gelo: 0 });
        muraglia(c, l, { da: -20, a: 2760, alto: () => -20, fondo: 1216, corso: 84, seme: 7109, tinta: T, gelo: 0 });
        // il soffitto, e i pilastri verso la piazza
        c.fillStyle = t("#2b2b36");
        c.fillRect(0, 0, W, 190);
        c.fillStyle = t("#d9d2c1");
        c.fillRect(2760, 176, W, 22);
        for (const x of [2860, 3820]) {
          muraglia(c, l, { da: x - 100, a: x + 100, alto: () => 190, fondo: 1290, corso: 120, seme: 7111 + x, tinta: ["#4a4b57", "#6d6e79", "#94949a"], gelo: 0 });
          c.fillStyle = "rgba(26,26,40,.42)";
          c.fillRect(x - 100, 190, 130, 1100);
        }
        // l'ombra copre tutto fin dove si ferma la luce
        const F = new Path2D();
        F.moveTo(-10, 1200);
        F.lineTo(2760, 1200);
        F.lineTo(3180, 1300);
        F.lineTo(2620, H);
        F.lineTo(-10, H);
        F.closePath();
        c.fillStyle = "rgba(24,24,40,.56)";
        c.fill(F);
        c.strokeStyle = rgba(mix(TAVOLOZZE[l].riflesso, "#fff3d8", 0.5), 0.35);
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(2800, 1210);
        c.lineTo(3180, 1300);
        c.lineTo(2620, H);
        c.stroke();
        const g = c.createLinearGradient(0, 0, 2760, 0);
        g.addColorStop(0, "rgba(18,18,32,.6)");
        g.addColorStop(1, "rgba(18,18,32,.12)");
        c.fillStyle = g;
        c.fillRect(0, 0, 2760, 1216);
        // il ripiano
        const { da, a, y } = RIPIANO;
        c.fillStyle = "rgba(16,16,28,.5)";
        c.fillRect(da, y + 50, a - da, 60);
        c.fillStyle = t("#5d5f6c");
        c.fillRect(da - 20, y, a - da + 40, 54);
        for (let i = 0; i < 260; i++) pennellata(c, da + r() * (a - da), y + 4 + r() * 46, 70, 8, 0, t(mix("#4a4b58", "#85868f", r())), r, 0.5);
        c.fillStyle = t("#8d8e98");
        c.fillRect(da - 20, y, a - da + 40, 7);
        // una fila, e davanti un'altra: ogni scaglia copre un poco quella di prima
        for (const [x1, dy, ss] of [[PROSSIMA.x - 60, 2, 1.12], [1560, 8, 1.2]]) for (let x = da + 60, i = 0; x < x1 - 40; x += 72, i++) scaglia(c, l, x, y + dy, ss, (r() - 0.5) * 0.14, 7113 + i * 5 + dy);
        return k;
      },
    },
  ],
  aria,
};
