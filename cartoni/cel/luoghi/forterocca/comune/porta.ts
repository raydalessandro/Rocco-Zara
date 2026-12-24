// La porta della Conca, da fuori e da dentro: la stessa, con davanti il solco che l'orso di
// guardia ha consumato nella pietra a forza di passarci (ep05, ep08).

import type { Fotogramma, Luogo, NomeLuce, Penna, Strato } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";
import { clamp, dado, mix } from "../../../motore/numeri";
import { pennellata } from "../../../motore/pittura";
import { nebbia } from "../../../attrezzi/mondo/lago";
import { TAVOLOZZE, tono } from "../../../attrezzi/mondo/tavolozza";
import { aria } from "../../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../../attrezzi/mondo/vento";
import { abetaia, fondoDeiMonti } from "./monti";
import { CALCE, OCRA, blocco, casa, cordoncino, lastrico, muro, torre } from "./pietra";
import { sterrato } from "./strada";

const W = 4600;
const H = 1800;
export const TERRA = 1300;
/** Il vano della porta: Zara ci passa sotto guardandola, Rocco misurandola. */
export const VANO = { x: 2300, w: 860, h: 800, base: 1180 } as const;
/** Il solco del doppio passo: avanti e indietro davanti alla porta. */
export const SOLCO = { da: 1640, a: 2960, y: 1330 } as const;
const MURO = 400;

/** Le finestre delle due torri: con la cosa `lumi` si accendono, e la sera si spengono una alla volta (ep08 s25). */
export const FINESTRE = [-1, 1].flatMap((d) => [-0.22, 0.22].map((u) => ({ x: VANO.x + d * 1190 + u * 470, y: 420, h: 84 })));

/** L'arco della porta: `k` allarga il contorno. */
function arco(k = 0): Path2D {
  const f = new Path2D();
  const { x, w, h, base } = VANO;
  const L = w / 2 + k;
  const imposta = base - h + w * 0.36;
  f.moveTo(x - L, base + 6);
  f.lineTo(x - L, imposta);
  f.ellipse(x, imposta, L, w * 0.36 + k, 0, Math.PI, Math.PI * 2);
  f.lineTo(x + L, base + 6);
  f.closePath();
  return f;
}
function mura(c: CanvasRenderingContext2D, l: NomeLuce, dentro: boolean): void {
  const t = tono(l);
  const r = dado(2205);
  c.save();
  const buco = new Path2D();
  buco.rect(0, 0, W, H);
  buco.addPath(arco());
  c.clip(buco, "evenodd");
  const alto = (x: number) => MURO + (Math.floor((x + 40) / 92) % 2 ? 0 : 62);
  muro(c, l, { da: 0, a: W, alto, fondo: VANO.base + 4, corso: 66, seme: 2207, vecchio: 0.6, tinta: dentro ? undefined : CALCE });
  // l'ombra alla base, dove il muro tocca terra
  const g = c.createLinearGradient(0, VANO.base - 150, 0, VANO.base);
  g.addColorStop(0, "rgba(52,50,58,0)");
  g.addColorStop(1, "rgba(52,50,58,.4)");
  c.fillStyle = g;
  c.fillRect(0, VANO.base - 150, W, 160);
  for (let i = 0; i < 260; i++) pennellata(c, r() * W, VANO.base - Math.pow(r(), 2) * 260, 40 + r() * 40, 9, Math.PI / 2, t(mix("#76824e", "#9c9a5a", r())), r, 0.32);
  c.restore();
  // i conci dell'arco, uno accanto all'altro
  const { x, w, h, base } = VANO;
  const imposta = base - h + w * 0.36;
  const B = 92;
  const n = 15;
  for (let i = 0; i < n; i++) {
    const p = (u: number, k: number): [number, number] => [x + Math.cos(u) * (w / 2 + k), imposta + Math.sin(u) * (w * 0.36 + k)];
    const [a0, a1] = [Math.PI * (1 + (i + 0.04) / n), Math.PI * (1 + (i + 0.96) / n)];
    blocco(c, l, [p(a0, B), p(a1, B), p(a1, 0), p(a0, 0)], r, { tinta: OCRA });
  }
  for (const d of [-1, 1])
    for (let y = base; y > imposta + 8; y -= 104) {
      const [a, b] = d < 0 ? [x - w / 2 - B, x - w / 2] : [x + w / 2, x + w / 2 + B];
      blocco(c, l, [[a, Math.max(imposta, y - 100)], [b, Math.max(imposta, y - 100)], [b, y], [a, y]], r, { tinta: OCRA });
    }
  // lo spessore del muro, in ombra, dal lato lontano dal sole
  c.save();
  c.clip(arco());
  const lato = TAVOLOZZE[l].lato;
  c.fillStyle = t("#575155");
  const s = 74;
  c.fillRect(lato > 0 ? x + w / 2 - s : x - w / 2, 0, s, H);
  const sotto = c.createLinearGradient(0, base - h, 0, base - h + 190);
  sotto.addColorStop(0, "rgba(40,38,48,.75)");
  sotto.addColorStop(1, "rgba(40,38,48,0)");
  c.fillStyle = sotto;
  c.fillRect(x - w / 2, base - h, w, 190);
  c.restore();
  // i battenti aperti contro il muro, e i cordoncini dei giurati alle maniglie
  for (const d of [-1, 1]) {
    const px = x + d * (w / 2 + B + 104);
    c.fillStyle = "rgba(40,38,46,.4)";
    c.fillRect(px - 98, base - 640, 200, 640);
    for (let i = 0; i < 5; i++) {
      c.fillStyle = t(mix("#6a5140", "#92714f", r()));
      c.fillRect(px - 92 + i * 37, base - 632 + Math.abs(i - 2) * 5, 35, 630);
      for (let j = 0; j < 12; j++) pennellata(c, px - 74 + i * 37, base - 40 - r() * 560, 110, 6, Math.PI / 2, t(mix("#5a4434", "#b08b62", r())), r, 0.5);
    }
    c.fillStyle = t("#4a4444");
    for (const y of [base - 540, base - 110]) c.fillRect(px - 96, y, 192, 24);
    for (let i = 0; i < 3; i++) cordoncino(c, l, px - 40 + i * 38, base - 336 + (i % 2) * 14, 96 + (i % 2) * 22, 2211 + i + d * 5);
  }
}
/** I cordoncini appesi all'arco: battono piano nel vento. */
const APPESI = Array.from({ length: 9 }, (_, i) => ({ x: VANO.x - 340 + i * 85, y: VANO.base - VANO.h - 60 + Math.pow(Math.abs(i - 4), 1.8) * 9 + 60, l: 74 + (i % 3) * 18, seme: 2221 + i }));

export function creaPorta(o: { id: string; dentro: boolean }): Luogo {
  const { dentro } = o;
  const oltre: Strato = {
    id: "oltre",
    p: 0.62,
    dipingi(l) {
      const k = tela(W, H);
      const c = contesto(k);
      if (dentro) {
        // da dentro si vede la valle da cui si è arrivati
        abetaia(c, l, { pts: [[0, 560], [900, 700], [1700, 930], [2300, 1000], [2900, 940], [3700, 690], [W, 540]], base: 1140, seme: 2231, velo: 0.16, scala: 1.15 });
        sterrato(c, l, { da: 0, a: W, alto: 1110, fondo: 1420, seme: 2233 });
      } else {
        for (const [x, w, h, T] of [[330, 420, 760, 0], [900, 380, 640, 1], [1420, 400, 720, 2], [1900, 330, 560, 0], [2690, 350, 590, 1], [3180, 420, 740, 0], [3700, 400, 650, 2], [4260, 440, 780, 0]] as const) casa(c, l, { x, y: 1130, w, h, seme: 2241 + x, porta: true, nodi: true, tinta: [undefined, CALCE, OCRA][T] });
        lastrico(c, l, { da: 0, a: W, alto: () => 1126, fondo: 1460, seme: 2243, prima: 16, ultima: 50 });
      }
      return k;
    },
    vivo: (pn, f) => nebbia(pn, f, { da: -200, a: W + 200, y: 1080, h: 170, seme: 2245, forza: 0.8 }),
  };
  return {
    id: o.id,
    misura: { w: W, h: H, cx: 2300, cy: 900, z0: 0.66, zMin: 0.61 },
    terra: () => TERRA,
    strati: [
      ...fondoDeiMonti({ w: W, h: H, or: 640, alti: 480, seme: dentro ? 5 : 3, nubi: 1 }),
      oltre,
      {
        id: "mura",
        p: 1,
        dipingi(l) {
          const k = tela(W, H);
          const c = contesto(k);
          for (const d of [-1, 1]) torre(c, l, { x: VANO.x + d * 1190, y: VANO.base, w: 470, h: 1130, seme: 2251 + d, campana: d > 0 });
          mura(c, l, dentro);
          const solco = (x: number, y: number) => clamp((x - SOLCO.da) / 120) * clamp((SOLCO.a - x) / 120) * Math.exp(-(((y - SOLCO.y) / 38) ** 2));
          lastrico(c, l, { da: 0, a: W, alto: () => VANO.base, fondo: H, seme: 2253, prima: 20, ultima: 92, erba: "#7f8a52", solco });
          // il solco: due strisce lisce e un po' più basse, larghe una zampa d'orso
          const t = tono(l);
          const r = dado(2255);
          for (const dy of [-26, 26])
            for (let i = 0; i < 230; i++) {
              const x = SOLCO.da + r() * (SOLCO.a - SOLCO.da);
              const orlo = r() < 0.4;
              pennellata(c, x, SOLCO.y + dy + (orlo ? -13 : (r() - 0.5) * 18), 70 + r() * 80, orlo ? 4 : 9, 0, t(orlo ? "#6f665c" : mix("#b9ab90", "#d9ccae", r())), r, 0.3 * clamp((x - SOLCO.da) / 160) * clamp((SOLCO.a - x) / 160));
            }
          return k;
        },
        vivo(pn: Penna, f: Fotogramma) {
          const t = tempoAria(f);
          for (const q of APPESI) cordoncino(pn.c, f.fondale, q.x, q.y, q.l, q.seme, Math.sin(t * 1.5 + q.seme) * q.l * (0.05 + 0.3 * f.meteo.vento) + q.l * 0.3 * f.meteo.vento * f.meteo.verso);
        },
      },
    ],
    aria,
  };
}
