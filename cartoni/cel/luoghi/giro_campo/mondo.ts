// cartoni/cel/luoghi/giro_campo/mondo.ts — il campo della carovana sulla Via (ep09), da guardare da ogni parte.
//
// Il fuoco sta in (0, 0); la Via corre lungo x. Terreno, erba e carichi hanno i colori del giorno: la notte e il caldo
// del fuoco ce li mette il lume della scena (set/lume.ts). L'orizzonte invece è già di notte.

import { Forma, contesto, tela } from "../../motore/inchiostro";
import { TAU, clamp, dado, liscio, mix, rgba } from "../../motore/numeri";
import { pennellata, sfuma } from "../../motore/pittura";
import { OR, PH, PW, type Oggetto, type Pianta, type Volume, ciuffo } from "../../set/mondo";
import { chiarore, faville, fiamma } from "../forterocca/comune/fuochi";
import { carico } from "../aperto/comune/carichi";
import { PRIMAVERA, verde } from "../aperto/comune/distesa";
import { dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { foschia } from "../../attrezzi/mondo/natura";
import { TAVOLOZZE } from "../../attrezzi/mondo/tavolozza";
import { luna } from "../vespro/comune/acqua";
import { massoTondo } from "../vespro/comune/sassi";

const NOTTE = "notteLuna";
const T = TAVOLOZZE[NOTTE];
/** la notte di LUCE_TORCE, che nella versione a strati vela tutto il quadro: qui la prende solo l'orizzonte */
const VELO = [[0, "#7484b8"], [0.7, "#8e9cc8"], [1, "#a09cbc"]] as const;
/** La luna sta dietro il fuoco, un poco a destra, guardando dalla Via (verso −z). */
const LUNA = Math.PI - 0.13;

// ------------------------------------------------------------- l'orizzonte --
const INIZIO = 0;
function dipingiOrizzonte(): HTMLCanvasElement {
  const k = tela(PW, PH);
  const c = contesto(k);
  const r = dado(911);
  const u = LUNA / TAU;
  const col = (x: number, y: number) => {
    const via = Math.abs(((x / PW - u + 1.5) % 1) - 0.5);
    return mix(sfuma(T.cielo.ombra, clamp(y / OR)), sfuma(T.cielo.sole, clamp(y / OR)), liscio(clamp(1 - via * 3.4)));
  };
  for (let y = 0; y < PH; y += 10)
    for (let x = 0; x < PW; x += 64) {
      c.fillStyle = col(x, y);
      c.fillRect(x, y, 65, 11);
    }
  for (let i = 0; i < 9000; i++) {
    const x = r() * PW;
    const y = r() * (OR + 30);
    pennellata(c, x, y, 90 + r() * 130, 14 + r() * 20, (r() - 0.5) * 0.2, col(x, y + r() * 40 - 20), r, 0.3);
  }
  c.globalAlpha = 0.85;
  c.drawImage(dipingiNuvole(NOTTE, 3, { w: PW, h: PH, or: OR }), 0, 0, PW, PH);
  c.globalAlpha = 1;
  // davanti alle nuvole, che qui sono strisce sottili: dietro ne uscirebbe tagliata a metà
  luna(c, { w: PW, or: OR, x: u * PW, y: OR * 0.77, r: 27, seme: 5001 });
  verde(c, NOTTE, PRIMAVERA, { da: 0, a: PW, alto: (x) => OR + Math.sin((x / PW) * TAU * 3) * 3, fondo: PH, seme: 5006, velo: 0.42, scala: 1 });
  foschia(c, NOTTE, PW, OR + 6, 110, 150);
  // dove il cielo tocca la terra c'è aria, non una riga
  const a = c.createLinearGradient(0, OR - 60, 0, OR + 110);
  for (const [q, v] of [[0, 0], [0.38, 0.68], [1, 0]]) a.addColorStop(q, rgba(T.foschia.colore, v));
  c.fillStyle = a;
  c.fillRect(0, OR - 60, PW, 170);
  const g = c.createLinearGradient(0, 0, 0, OR);
  for (const [q, v] of VELO) g.addColorStop(q, v);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = g;
  c.fillRect(0, 0, PW, PH);
  return k;
}

// --------------------------------------------------------------- il terreno --
/** metà della Via, di traverso */
const VIA = 370;
const onda = (x: number, z: number) => Math.sin(x * 0.0021 + 1.3 * Math.sin(z * 0.0013)) * 0.6 + Math.sin(z * 0.0034 + x * 0.0011) * 0.4;
/** le altre Vie, lontane: righe dritte nel verde */
const altraVia = (x: number, z: number) => Math.abs(z + 3300) < 90 || Math.abs(z - 4200) < 100 || Math.abs(x - 5200 - z * 0.12) < 95 || Math.abs(x + 6100 + z * 0.2) < 95;
const pietra = (u: number) => mix("#a99f8c", "#efe4c8", 0.25 + u * 0.75);
function terra(x: number, z: number, u: number): string {
  const prato = mix(mix(PRIMAVERA.ombra, PRIMAVERA.sole, clamp(0.45 + 0.35 * onda(x * 1.6, z * 1.4) + (u - 0.5) * 0.45)), PRIMAVERA.secco, u > 0.86 ? 0.4 : 0);
  if (altraVia(x, z)) return pietra(u);
  const d = Math.abs(z) - VIA;
  if (d > 26) return prato;
  // l'orlo della Via è tirato a filo, con la terra smossa accanto
  if (d > 0) return mix("#8d7c5c", prato, u * 0.6);
  if (d > -16) return mix("#978b76", "#c4b99e", u);
  const r = Math.hypot(x, z);
  const cenere = liscio(clamp((235 - r) / 70));
  return mix(pietra(clamp(u + 0.16 * onda(x * 3, z * 9))), mix("#4a4240", "#7a6d66", u), cenere);
}

// ---------------------------------------------------------------- le piante --
const CARICHI = [["sacchi", -1500, -640, 0], ["balle", -260, -700, 9], ["corde", 1800, 600, 18], ["sacchi", 2700, 560, 31], ["balle", -2900, 610, 44]] as const;
function semina(): Pianta[] {
  const r = dado(917);
  const tinte = 5;
  const verdi = Array.from({ length: tinte }, (_, i) => mix(PRIMAVERA.ombra, mix(PRIMAVERA.sole, PRIMAVERA.secco, 0.3), i / (tinte - 1)));
  const erbe = verdi.map((v, i) => [1, 2, 3, 4].map((s) => ciuffo(v, 100 + i * 10 + s)));
  const fiori = verdi.map((v, i) => ["#fff6e0", "#f2cf4e"].map((f, j) => ciuffo(v, 100 + i * 10 + j + 5, f)));
  const P: Pianta[] = [];
  for (let i = 0; i < 22000; i++) {
    const a = r() * TAU;
    const d = 3300 * Math.pow(r(), 0.62);
    const [x, z] = [Math.cos(a) * d, Math.sin(a) * d];
    if (Math.abs(z) < VIA + 8 + r() * 26 || altraVia(x, z)) continue;
    const t = clamp(Math.round((0.5 + 0.4 * onda(x * 1.6, z * 1.4)) * (tinte - 1) + (r() - 0.5) * 1.8), 0, tinte - 1);
    const h = (22 + 36 * Math.pow(r(), 1.5)) * Math.sqrt(clamp((3300 - d) / 1300));
    P.push({ x, z, h, img: r() < 0.05 ? fiori[t][(r() * 2) | 0] : erbe[t][(r() * 4) | 0], molle: 0.2, fase: r() * TAU });
  }
  for (const [che, x, z, seme] of CARICHI) {
    const k = tela(1000, 560);
    carico(contesto(k), "giorno", { x: 500, y: 520, che, seme: 5115 + seme });
    P.push({ x, z, h: 560, img: k, molle: 0, fase: 0, giu: 36 });
  }
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU;
    const w = 62 + r() * 22;
    const h = 40 + r() * 16;
    const k = tela(140, 110);
    massoTondo(contesto(k), "giorno", { x: 70, y: 84, w, h, seme: 5119 + i });
    P.push({ x: Math.cos(a) * 205, z: Math.sin(a) * 205, h: 110, img: k, molle: 0, fase: 0, giu: 22 });
  }
  return P;
}

// ---------------------------------------------------------------- il fuoco --
/** I legni: due capi [x, y, z] ciascuno, appoggiati uno all'altro. */
const LEGNI = Array.from({ length: 7 }, (_, i) => {
  const a = (i / 7) * TAU + 0.3;
  return { da: [Math.cos(a) * 128, 11, Math.sin(a) * 128], a: [Math.cos(a + 2.6) * 34, 52 + (i % 3) * 9, Math.sin(a + 2.6) * 34], col: ["#5b4334", "#6d5140", "#4d3a30"][i % 3] };
});
const fuoco: Oggetto = {
  x: 0,
  z: 0,
  dipingi(c, { V }, f) {
    const k = 1 - 0.8 * (f.meteo.piena ?? 0);
    const pn = { c } as Parameters<typeof fiamma>[0];
    const base = V(0, 0, 0);
    const legno = (q: (typeof LEGNI)[number]) => {
      const [p, s] = [V(q.da[0], q.da[1], q.da[2]), V(q.a[0], q.a[1], q.a[2])];
      const tronco = (r: number, su: number) => new Forma().gusci([[p.x, p.y - su * p.k, r * p.k], [s.x, s.y - su * s.k, r * 0.86 * s.k]]).p;
      c.fillStyle = "#231a18";
      c.fill(tronco(13.5, 0));
      c.fillStyle = q.col;
      c.fill(tronco(11, 0));
      // la parte verso le fiamme è accesa
      c.fillStyle = `rgba(255,150,70,${0.25 + 0.4 * k})`;
      c.fill(tronco(4.5, 4.5));
    };
    const L = [...LEGNI].sort((a, b) => V(b.da[0], 0, b.da[2]).d - V(a.da[0], 0, a.da[2]).d);
    L.slice(0, 4).forEach(legno);
    // la brace, sotto
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(255,150,60,.85)");
    g.addColorStop(1, "rgba(255,110,40,0)");
    c.save();
    c.translate(base.x, base.y - 14 * base.k);
    c.scale(110 * base.k, 34 * base.k);
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
    // le lingue stanno in tre punti veri: girando si scambiano il posto
    const lingue = [[0, 0, 250, 21], [58, 26, 142, 22], [-52, 34, 158, 24], [6, -60, 126, 26]].map(([x, z, h, seme]) => ({ v: V(x, 14, z), h, seme }));
    for (const { v, h, seme } of lingue.sort((a, b) => b.v.d - a.v.d)) fiamma(pn, f, { x: v.x, y: v.y, h: h * v.k, seme, lume: 0, forza: k });
    L.slice(4).forEach(legno);
    c.save();
    c.translate(base.x, base.y);
    c.scale(base.k, base.k);
    faville(pn, f, { x: 0, y: -130, alto: 620, largo: 120, n: Math.round(14 * k), seme: 5121 });
    c.restore();
  },
};

export const mondo: Volume = {
  base: "#7d86ac",
  inizio: INIZIO,
  orizzonte: dipingiOrizzonte,
  terra,
  piante: semina,
  oggetti: [fuoco],
  // l'alone del fuoco nell'aria sta dietro alle figure: chi è più in là non ci sbiadisce dentro
  lontano(c, { V }, f) {
    const v = V(0, 110, 0);
    if (v.d > 300) chiarore(c, v.x, v.y, 1150 * v.k, 0.75 * (1 - 0.8 * (f.meteo.piena ?? 0)));
  },
};
