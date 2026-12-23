// La più bella della cava: un blocco squadrato, chiaro, perfetto (ep07 s11). (x, y) è il suo centro;
// alla scala 1 è largo 420 e alto 300. Va su `argine_chiave`, davanti al vuoto: l'incastro la sputa.
import type { Fotogramma, Inserto, Penna } from "../motore/contratti";
import { dado } from "../motore/numeri";
import { blocco } from "../luoghi/forterocca/comune/pietra";
import { figurina } from "../luoghi/soglia/comune/figurina";
import { tono } from "../luoghi/soglia/comune/tavolozza";

export interface DatiPietraDritta {
  x: number;
  y: number;
  s?: number;
  gira?: number;
}
function pietraDritta({ c }: Penna, { x, y, s = 1, gira = 0 }: DatiPietraDritta, f: Fotogramma): void {
  figurina(c, f.fondale, {
    id: "pietra_dritta", w: 500, h: 380, px: 250, py: 190,
    dipingi(k, l) {
      const t = tono(l);
      // il fianco sotto e quello in ombra: è una cosa spessa, tagliata a filo
      k.fillStyle = t("#5d5650");
      k.fillRect(38, 40, 426, 308);
      blocco(k, l, [[40, 40], [460, 40], [460, 340], [40, 340]], dado(4301), { tinta: ["#b3a894", "#e2d8c1", "#fffaea"] });
      // lo spigolo vivo, e la riga dello scalpello tutt'attorno
      k.strokeStyle = t("#fff8e4");
      k.lineWidth = 6;
      k.strokeRect(46, 46, 408, 288);
      k.strokeStyle = t("#a89c86");
      k.lineWidth = 3;
      k.strokeRect(70, 70, 360, 240);
      k.strokeStyle = t("#4a4544");
      k.lineWidth = 5;
      k.strokeRect(39, 39, 422, 302);
    },
  }, x, y, s, gira);
}
export const inserto: Inserto<DatiPietraDritta> = { id: "pietra_dritta", disegna: pietraDritta };
