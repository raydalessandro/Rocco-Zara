// La conca ferma: l'unica acqua della Conca che non corre. D'autunno ci salta il sassolino (ep05),
// col primo gelo è uno specchio coi fuochi dentro (ep07). Si guarda dall'acqua verso la riva: chi
// sta sul bordo si riflette sotto di sé (`riflesso` sull'attore, con y = RIVA.orlo).

import type { Fotogramma, Luogo, Penna } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { clamp, dado, lerp } from "../../../motore/numeri";
import { nebbia } from "../../../attrezzi/mondo/lago";
import { aria } from "../../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../../attrezzi/mondo/vento";
import { massoTondo } from "../../vespro/comune/sassi";
import type { Citta } from "./citta";
import { acquaDiConca, dietroLaConca, ghiaccio, specchio } from "./conche";
import { chiarore, fiamma } from "./fuochi";
import { eNotte, lastrico, muro } from "./pietra";

const W = 4800;
const H = 1800;
/** Le zampe sul bordo; l'orlo della pietra, dove comincia l'acqua. */
export const RIVA = { piedi: 1236, orlo: 1300 } as const;
/** Il punto dell'acqua dove salta il sassolino: primo tocco, secondo, e dove va giù. */
export const SALTI = [[2700, 1400], [3060, 1384], [3300, 1376]] as const;
/** I fuochi lontani, dall'altra parte. */
export const FUOCHI = [[620, 1006, 70], [1390, 1002, 62], [2560, 1002, 66], [3260, 1000, 74], [3980, 1004, 64]] as const;
const CITTA: Citta = {
  seme: 2701,
  fondo: 1160,
  gradoni: [
    { y: 560, da: 900, a: 2300, vasca: 1500, mezza: 90, casa: 104 },
    { y: 730, da: 500, a: 2700, vasca: 1610, mezza: 130, casa: 130 },
    { y: 930, da: 100, a: 3100, vasca: 1480, mezza: 170, casa: 156 },
  ],
  torri: [[1130, 0, 90, 260], [2480, 1, 100, 300]],
};
export function creaFerma(o: { id: string; gelo: boolean }): Luogo {
  const g = o.gelo ? 1 : 0;
  const S = specchio({ w: W, or: RIVA.orlo + 60, fondo: H, seme: 2703 });
  const fuochi = (pn: Penna, f: Fotogramma): void => {
    if (!o.gelo || !eNotte(f.fondale)) return;
    for (const [x, y, h] of FUOCHI) fiamma(pn, f, { x, y, h, seme: x, lume: 5 });
  };
  return {
    id: o.id,
    misura: { w: W, h: H, cx: 2300, cy: 940, z0: 0.68, zMin: 0.61 },
    terra: () => RIVA.piedi,
    strati: [
      ...dietroLaConca({ w: W, h: H, seme: o.gelo ? 13 : 15, citta: CITTA, gelo: g * 0.8, velo: 0.9 }),
      {
        id: "riva",
        p: 1,
        dipingi(l) {
          const k = tela(W, H);
          const c = contesto(k);
          muro(c, l, { da: 0, a: W, alto: (x) => 1010 + Math.sin(x * 0.004) * 14, fondo: 1140, corso: 46, seme: 2705, vecchio: 0.9, gelo: g });
          lastrico(c, l, { da: 0, a: W, alto: () => 1128, fondo: RIVA.orlo + 6, seme: 2707, prima: 22, ultima: 50, gelo: g });
          muro(c, l, { da: 0, a: W, alto: () => RIVA.orlo - 4, fondo: RIVA.orlo + 62, corso: 60, seme: 2709, vecchio: 0.4, gelo: g * 0.7, bagnato: () => (o.gelo ? 0.1 : 0.5) });
          if (o.gelo) ghiaccio(c, l, { w: W, or: RIVA.orlo + 56, fondo: H, seme: 2711 });
          else acquaDiConca(c, l, { da: 0, a: W, or: RIVA.orlo + 56, fondo: H, seme: 2713, muro: "#a39a88" });
          for (const [x, w, h] of [[640, 170, 150], [3820, 210, 180], [4060, 120, 90]]) massoTondo(c, l, { x, y: 1236, w, h, seme: x });
          return k;
        },
        vivo(pn, f) {
          fuochi(pn, f);
          const { c } = pn;
          if (!o.gelo) S(pn, f);
          else if (eNotte(f.fondale)) {
            // i fuochi nel ghiaccio: strisce lunghe e ferme, che tremano appena
            const t = tempoAria(f);
            const r = dado(2715);
            c.save();
            c.globalCompositeOperation = "screen";
            for (const [x, , h] of FUOCHI) {
              chiarore(c, x, RIVA.orlo + 190, h * 3.6, 0.9, 1.4);
              for (let i = 0; i < 24; i++) {
                const v = r();
                const y = lerp(RIVA.orlo + 70, RIVA.orlo + 460, v);
                c.globalAlpha = 0.6 * (1 - v) * clamp(0.8 + 0.2 * Math.sin(t * 1.4 + i));
                c.fillStyle = i % 3 ? "#ff9d4a" : "#ffd58a";
                c.beginPath();
                c.ellipse(x + (r() - 0.5) * h * (0.6 + v) + Math.sin(t * 0.9 + i * 2) * 3, y, h * (0.3 + r() * 0.5), 3 + r() * 4, 0, 0, 7);
                c.fill();
              }
            }
            c.restore();
          }
          nebbia(pn, f, { da: -200, a: W + 200, y: 1180, h: 90, seme: 2717, forza: 0.4 });
        },
      },
    ],
    aria,
  };
}
