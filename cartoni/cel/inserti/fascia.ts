// La fascia di cuoio della scorta, posata sulla lastra (ep08 s19-s23, su `PIANO.fascia`). `posa` 0…1: da
// tenuta in alto a posata, che si affloscia. Stesso cuoio e stessa fibbia d'osso di quella addosso all'orso
// (cast/orso/index.ts): se cambia là, cambia anche qui.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, clamp, lerp, liscio } from "../motore/numeri";
import { ombretta } from "../luoghi/soglia/comune/figurina";

export interface DatiFascia {
  x: number;
  y: number;
  s?: number;
  posa?: number;
}
const K = { ink: "#241812", cuoio: "#8c5a33", dentro: "#6a4227", scuro: "#4d2f1b", osso: "#d8c7a2" };

function fascia(pn: Penna, { x, y, s = 1, posa = 1 }: DatiFascia): void {
  const { c } = pn;
  const g = liscio(clamp(posa));
  const su = (1 - g) * 210 * s;
  ombretta(c, x - pn.luce.lato * 12 * s, y + 10 * s, lerp(250, 236, g) * s, lerp(40, 62, g) * s, lerp(0.16, 0.6, g));
  const [a, b] = [lerp(150, 206, g) * s, lerp(70, 50, g) * s];
  // l'anello di cuoio sta di taglio: si vede il dentro della metà lontana e il fuori di quella vicina
  const terra = (u: number): P => [x + Math.cos(u) * a * (1 + 0.05 * Math.sin(u * 3 + 1)), y - su + Math.sin(u) * b * (1 + 0.1 * Math.sin(u * 2))];
  const alto = (u: number) => (lerp(62, 44, g) + g * (9 * Math.sin(u * 2 + 0.6) + 5 * Math.sin(u * 5))) * s;
  const lembo = (u: number, k: number, fuori = 0): P => {
    const [px, py] = terra(u);
    return [px + Math.cos(u) * fuori * s, py - alto(u) * k + Math.sin(u) * fuori * s * 0.3];
  };
  const striscia = (da: number, fino: number, base: string, cucita: boolean) => {
    const U = Array.from({ length: 33 }, (_, i) => lerp(da, fino, i / 32));
    const F = new Forma().poli([...U.map((u) => lembo(u, 0)), ...U.map((u) => lembo(u, 1, 5)).reverse()]);
    pezzo(pn, F, {
      base, ink: K.ink, luce: [6 * s, -9 * s],
      deco: (k) => {
        for (const v of [0.16, 0.84]) for (let i = 0; i < 32; i += 1.25) {
          const u = lerp(da, fino, i / 32);
          tratto(k, [lembo(u, v), lembo(u + (0.62 * (fino - da)) / 32, v)], (cucita ? 3.4 : 2.4) * s, cucita ? K.scuro : "rgba(40,24,14,.6)", [0.6, 0.6]);
        }
        // il cuoio lucido d'uso: una riga chiara, dove ha toccato la spalla
        if (cucita) tratto(k, U.filter((_, i) => i > 6 && i < 22).map((u) => lembo(u, 0.62)), 5 * s, "rgba(222,170,112,.55)");
      },
    });
  };
  striscia(Math.PI, TAU, K.dentro, false);
  // il capo che avanza: esce dalla fibbia e si posa di lato
  const capo = (v: number): P[] => [[0.62, 0], [0.82, 14], [1.1, 26], [1.42, 34], [1.66, 40]].map(([k, d]) => [x + a * k, y - su + (d + 6) * s - v * (30 - k * 3) * s - (1 - g) * k * -46 * s]);
  pezzo(pn, new Forma().poli([...capo(0), ...capo(1).reverse()]), { base: K.cuoio, ink: K.ink, luce: [4 * s, -6 * s], deco: (k) => { for (const q of capo(0.5).slice(1, 4)) { k.fillStyle = K.scuro; k.beginPath(); k.arc(q[0], q[1], 3.6 * s, 0, TAU); k.fill(); } } });
  striscia(0, Math.PI, K.cuoio, true);
  // la fibbia d'osso
  const [fx, fy] = lembo(0.86, 0.5);
  const R = (h: number, w: number): P[] => [[-w, -h], [w, -h], [w, h], [-w, h]].map(([p, q]) => [fx + p * s, fy + (q + p * 0.12) * s]);
  pezzo(pn, new Forma().poli(R(34, 24)), { base: K.osso, ink: K.ink, luce: [4 * s, -5 * s] });
  pezzo(pn, new Forma().poli(R(20, 11)), { base: K.cuoio, ink: K.ink, w: pn.w * 0.7, forza: 0 });
  tratto(c, [[fx - 22 * s, fy], [fx + 12 * s, fy + 2 * s]], 7 * s, K.osso, [1, 0.6]);
}
export const inserto: Inserto<DatiFascia> = { id: "fascia", disegna: fascia };
