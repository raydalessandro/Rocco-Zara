// Anguicorte da fuori, sulla Via: prima si sente, poi dalla nebbia esce una riga dritta (ep10 s01,
// s21; ep11 s19). `meteo.nebbia` a 1 la nasconde tutta, e calando la scopre.

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { dado, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { nebbia } from "../../attrezzi/mondo/lago";
import { stendiErba } from "../../attrezzi/mondo/natura";
import { colorePrato, prateria } from "../../attrezzi/mondo/prateria";
import { erbaTranne } from "../../attrezzi/mondo/suolo";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { INVERNO, distesa, verde, via } from "../aperto/comune/distesa";
import { gelata, mura, profiloDiCitta, selciato } from "./comune/citta";

const W = 5600;
const H = 1800;
export const TERRA = 1360;
/** L'ultima pietra: a sinistra di qui è selciato, a destra la terra. Qui la zampa saluta (ep10 s21). */
export const ULTIMA = { x: 1780, y: 1360 } as const;
/** Dove l'erba non cresce. */
const nuda = (_x: number, y: number) => y > 1190 && y < 1550;
const erba = prateria(W, INVERNO, { da: 0, a: W, alto: () => 1120, fondo: 1790, fitto: 11, h: [16, 44], seme: 6001, libero: nuda });

/** La nebbia che copre: due veli larghi, uno davanti alla città e uno sulla Via. */
function velo({ c }: Penna, f: Fotogramma, y0: number, y1: number, k: number): void {
  const n = Math.max(0, (f.meteo.nebbia ?? 0) - 0.35) / 0.65;
  if (n <= 0) return;
  const col = mix(TAVOLOZZE[f.fondale].foschia.colore, "#ffffff", 0.2);
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, rgba(col, 0));
  g.addColorStop(0.3, rgba(col, n * k));
  g.addColorStop(1, rgba(col, n * k * 0.85));
  c.fillStyle = g;
  c.fillRect(-400, y0, W + 800, y1 - y0);
}
export const luogo: Luogo = {
  id: "anguicorte",
  misura: { w: W, h: H, cx: 2700, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: () => TERRA,
  suolo: erbaTranne(nuda),
  strati: [
    ...distesa({ w: W, h: H, or: 800, seme: 13, nubi: 2, verdi: INVERNO, neve: 0.35 }),
    {
      id: "citta",
      p: 0.34,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        verde(c, l, INVERNO, { da: 0, a: W, alto: () => 900, fondo: 1400, seme: 6003, velo: 0.24, scala: 1.1 });
        profiloDiCitta(c, l, { x: 2650, y: 800, w: 2500, h: 560, seme: 6005, velo: 0.3 });
        mura(c, l, { da: -20, a: W + 20, cima: 700, base: 930, seme: 6007, passo: 260, corso: 20, velo: 0.2, vani: [[2590, 2710]] });
        c.fillStyle = mix("#3b3d4a", TAVOLOZZE[l].foschia.colore, 0.3);
        c.fillRect(2590, 760, 120, 172);
        return k;
      },
      vivo(pn, f) {
        velo(pn, f, 120, 1500, 1);
        nebbia(pn, f, { da: -200, a: W + 200, y: 930, h: 170, seme: 6009, forza: 1 });
      },
    },
    {
      id: "via",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const g = gelata(l);
        stendiErba(c, { w: W, h: H, alto: () => 1120, colore: colorePrato(l, W, INVERNO), seme: 6011 });
        via(c, l, { da: -20, a: W, alto: 1210, fondo: 1530, seme: 6013, gelo: g * 0.6 + 0.1 });
        selciato(c, l, { da: -300, a: ULTIMA.x + 160, alto: () => 1218, fondo: 1518, seme: 6015, prima: 40, ultima: 74, gelo: g * 0.7 + 0.1, perde: 900, tiene: [ULTIMA.x, ULTIMA.y] });
        // la terra della Via viene sopra le ultime lastre, e ne mangia gli spigoli
        const t = tono(l);
        const r = dado(6017);
        for (let i = 0; i < 420; i++) {
          const u = r() ** 0.7;
          pennellata(c, ULTIMA.x - 860 + u * 1060, 1226 + r() * 284, 50 + r() * 90, 5 + r() * 9, (r() - 0.5) * 0.06, t(mix("#b3a68c", "#dccfb2", r())), r, 0.25 + 0.35 * u);
        }
        return k;
      },
      vivo(pn, f) {
        erba.dietro(pn, f);
        velo(pn, f, 760, 1640, 0.9);
      },
    },
  ],
  vivo: erba.davanti,
  aria,
};
