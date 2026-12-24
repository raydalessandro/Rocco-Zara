// Il mercato grande: in alto la loggia piena di sole, sotto l'ombra, e i due varchi che si chiudono
// (ep11 s04, s07-s10, s13). `meteo.piena` 0→1: le grate dei varchi scendono.

import type { Fotogramma, Luogo, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { clamp, dado, liscio } from "../../motore/numeri";
import { nebbia } from "../../attrezzi/mondo/lago";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { aria } from "../../attrezzi/mondo/tempesta";
import { palo, trave } from "../vespro/comune/legni";
import { banco } from "../forterocca/comune/banchi";
import { carico } from "../aperto/comune/carichi";
import { INVERNO, distesa } from "../aperto/comune/distesa";
import { gelata, muraglia, palazzo, profiloDiCitta, selciato } from "../anguicorte/comune/citta";
import { loggia } from "../anguicorte/comune/loggia";

const W = 7200;
const H = 1800;
export const TERRA = 1340;
/** Il bordo della loggia, dove sta la corte. */
export const LOGGIA = { da: 2100, a: 4900, piano: 660, terra: 1180, cima: 150, passo: 400, seme: 7001 } as const;
/** I varchi: x, larghezza, cima. */
export const VARCHI = [{ x: 1560, w: 560, cima: 640, terra: 1190 }, { x: 5440, w: 560, cima: 640, terra: 1190 }] as const;
/** Il palo di Artiglio. */
export const PALO = { x: 4560, cima: 520, y: 1290 } as const;
/** I sacchi dove sta ferma Zara. */
export const SACCHI = { x: 2560, y: 1330 } as const;

export const luogo: Luogo = {
  id: "anguicorte_mercato_grande",
  misura: { w: W, h: H, cx: 3500, cy: 900, z0: 0.66, zMin: 0.61 },
  terra: () => TERRA,
  strati: [
    ...distesa({ w: W, h: H, or: 900, seme: 25, nubi: 8, verdi: INVERNO }),
    {
      id: "sopra",
      p: 0.5,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        profiloDiCitta(c, l, { x: 3600, y: 1000, w: 6600, h: 900, seme: 7003, velo: 0.28 });
        return k;
      },
      vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 960, h: 200, seme: 7005, forza: 0.7 }),
    },
    {
      id: "piazza",
      p: 1,
      dipingi(l) {
        const k = tela(W, H);
        const c = contesto(k);
        const t = tono(l);
        for (const [x, w, h] of [[560, 960, 760], [6460, 980, 820]]) palazzo(c, l, { x, y: 1184, w, h, seme: 7007 + x, piani: 4, rango: 0.45, porta: 240 });
        for (const v of VARCHI) {
          const [a, b] = [v.x - v.w / 2, v.x + v.w / 2];
          for (const [q0, q1, y0] of [[a - 260, a, 480], [b, b + 270, 480]]) muraglia(c, l, { da: q0, a: q1, alto: () => y0, fondo: 1190, corso: 58, seme: 7009 + q0 });
          muraglia(c, l, { da: a - 2, a: b + 2, alto: () => 480, fondo: v.cima, corso: 58, seme: 7011 + a });
          // il passaggio: buio, e in fondo un'altra strada
          c.fillStyle = t("#3b3c49");
          c.fillRect(a, v.cima, v.w, v.terra - v.cima);
          const m = [a + v.w * 0.24, v.cima + 130, v.w * 0.52, v.terra - v.cima - 170] as const;
          c.fillStyle = t("#8f919a");
          c.fillRect(...m);
          palazzo(c, l, { x: v.x, y: m[1] + m[3], w: m[2], h: m[3] * 0.86, seme: 7010 + a, piani: 2, rango: 0.3 });
          c.fillStyle = t("#5c5d69");
          c.beginPath();
          c.moveTo(m[0], m[1] + m[3]);
          c.lineTo(m[0] + m[2], m[1] + m[3]);
          c.lineTo(b, v.terra);
          c.lineTo(a, v.terra);
          c.fill();
          c.fillStyle = t("#e4dfd2");
          c.fillRect(a - 60, v.cima - 40, v.w + 120, 44);
          c.fillStyle = t("#f4f0e4");
          c.fillRect(a - 270, 466, v.w + 540, 20);
        }
        loggia(c, l, LOGGIA);
        selciato(c, l, { da: -20, a: W + 20, alto: () => 1184, fondo: H, seme: 7013, prima: 22, ultima: 94, gelo: gelata(l) * 0.6 });
        // l'ombra della loggia cade sulla piazza: finisce netta
        c.fillStyle = "rgba(34,34,54,.36)";
        c.fillRect(LOGGIA.da - 30, 1184, LOGGIA.a - LOGGIA.da + 60, 66);
        banco(c, l, { x: 620, y: 1230, w: 620, seme: 7015, merce: "frutta", tinte: ["#8c6a6a", "#e0d3ba"] });
        banco(c, l, { x: 6420, y: 1230, w: 640, seme: 7017, merce: "castagne", tinte: ["#5f7484", "#dcd5c2"] });
        const r = dado(7019);
        palo(c, l, PALO.x, PALO.cima, PALO.y, 40, r, 6);
        trave(c, l, [PALO.x - 100, PALO.cima + 14], [PALO.x + 100, PALO.cima + 10], 26, 0.6, r);
        const g = gelata(l);
        carico(c, l, { x: SACCHI.x, y: SACCHI.y - 40, che: "sacchi", seme: 7021, s: 1.05, gelo: g });
        carico(c, l, { x: 3240, y: 1286, che: "balle", seme: 7023, s: 0.95, gelo: g });
        carico(c, l, { x: 3860, y: 1286, che: "corde", seme: 7025, s: 0.95, gelo: g });
        return k;
      },
      vivo({ c }: Penna, f: Fotogramma) {
        const t = tono(f.fondale);
        const giu = liscio(clamp(f.meteo.piena ?? 0));
        for (const v of VARCHI) {
          const [a, h] = [v.x - v.w / 2, v.terra - v.cima];
          c.save();
          c.beginPath();
          c.rect(a, v.cima + 4, v.w, h);
          c.clip();
          c.translate(0, (giu - 1) * (h - 60));
          for (const [dx, col, g] of [[5, "#26232a", 17], [0, "#4a4348", 13]] as const) {
            c.fillStyle = t(col);
            for (let i = 0; i <= 8; i++) {
              const x = a + (v.w * i) / 8 - g / 2 + dx;
              c.fillRect(x, v.cima, g, h - 26);
              c.beginPath();
              c.moveTo(x, v.terra - 26);
              c.lineTo(x + g / 2, v.terra + 2);
              c.lineTo(x + g, v.terra - 26);
              c.fill();
            }
            for (let j = 0; j < 5; j++) c.fillRect(a, v.cima + 40 + j * 110 + dx, v.w, g * 0.8);
          }
          c.restore();
        }
      },
    },
  ],
  aria,
};
