// Una coda di serpe larga che passa sulla lastra liscia, vista dall'alto (ep10 s18, sopra `capovolta` che: "lastra").
// Chi cammina è già fuori dal quadro, in alto: si vede solo quello che si tira dietro, da destra a sinistra.
// (x, y) è il centro del passaggio, a scala 1 in un quadro largo fino a 2400. `u` 0 non c'è ancora … 1 è passata.
import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, clamp, curva, lerp, mix } from "../motore/numeri";

export interface DatiCodaSerpe {
  x: number;
  y: number;
  u: number;
  scala?: number;
}
const K = { pelle: "#7a6a4c", scura: "#4d4231", chiara: "#a8976f", ink: "#241d14" };
/** La coda: scende dall'alto, si posa, e si assottiglia fino alla punta. [x, y, raggio] */
const CODA = curva([[-1150, -2300], [-760, -1300], [-330, -560], [160, -60], [760, 70], [1380, 20], [2080, 0]], 14).map((p, i, T): P => {
  const v = i / (T.length - 1);
  return [p[0], p[1], 168 * Math.pow(1 - clamp((v - 0.42) / 0.58), 0.8) + 7];
});
const [PRIMA, DOPO] = [1800, -3400];

function codaSerpe(pn: Penna, { x, y, u, scala: s = 1 }: DatiCodaSerpe): void {
  if (u <= 0 || u >= 1) return;
  const { c } = pn;
  const via = lerp(PRIMA, DOPO, u);
  // serpeggia lungo una traccia ferma sulla pietra: ogni pezzo passa dove è passato quello prima
  const Q = CODA.map(([a, b, r]): P => [x + (a + via) * s, y + (b + Math.sin((a + via) * 0.0042) * 78 * clamp((b + 700) / 600)) * s, r * s]);
  const F = new Forma().catena(Q);
  // la direzione in ogni punto, per mettere le squame di traverso
  const lato = Q.map((_, i): P => {
    const [a, b] = [Q[Math.max(0, i - 1)], Q[Math.min(Q.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  /** un punto sulla pelle: `i` lungo la coda, `v` di traverso, -1…1; `d` px più avanti */
  const pelle = (i: number, v: number, d = 0): P => {
    const j = Math.min(Q.length - 2, Math.floor(i));
    const k = i - j;
    const [px, py, r] = [0, 1, 2].map((n) => lerp(Q[j][n], Q[j + 1][n], k));
    const [dx, dy] = lato[j];
    return [px - dy * v * r + dx * d, py + dx * v * r + dy * d];
  };
  c.save();
  c.translate(-pn.luce.lato * 26 * s, 34 * s);
  c.fillStyle = "rgba(60,50,62,.34)";
  c.fill(F.p, "nonzero");
  c.restore();
  pezzo(pn, F, {
    base: K.pelle, ink: K.ink, w: pn.w * 1.3, luce: [26 * s, -30 * s],
    deco: (k) => {
      // il passo delle squame segue la larghezza: grandi sul grosso, fitte verso la punta
      let i = 1;
      for (let fila = 0; i < Q.length - 2; fila++) {
        const j = Math.floor(i);
        const r = Q[j][2];
        const lungo = Math.hypot(Q[j + 1][0] - Q[j][0], Q[j + 1][1] - Q[j][1]) || 1;
        const passo = Math.max(9 * s, r * 0.27);
        for (let n = -4; n <= 4; n++) {
          const v = (n + (fila % 2) * 0.5) * 0.25;
          if (Math.abs(v) > 1.05) continue;
          const l = passo * 0.95;
          const S = [pelle(i, v - 0.12, 0), pelle(i, v - 0.07, l * 0.7), pelle(i, v, l), pelle(i, v + 0.07, l * 0.7), pelle(i, v + 0.12, 0)];
          if (Math.abs(v) < 0.3) {
            k.fillStyle = mix(K.pelle, K.scura, 0.55 + 0.3 * Math.cos(fila * 0.9));
            k.fill(new Forma().poli([...S, pelle(i, v, -l * 0.6)]).p);
          }
          tratto(k, S, Math.max(1.6 * s, r * 0.028), "rgba(44,36,24,.62)", [0.3, 0.3]);
        }
        i += passo / lungo;
      }
      // il lucido lungo il dorso
      tratto(k, Array.from({ length: 40 }, (_, n) => pelle(2 + (n / 39) * (Q.length - 8), -0.5 * pn.luce.lato)), (n) => 26 * s * (1 - n) + 2, "rgba(238,222,180,.3)");
    },
  });
}
export const inserto: Inserto<DatiCodaSerpe> = { id: "coda_serpe", disegna: codaSerpe };
