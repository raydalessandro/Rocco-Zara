// La Soglia dall'alto (s01): una collina sola, dove un mondo finisce e l'altro non è
// ancora cominciato. Il terreno è un vero rilievo, visto in prospettiva da un drone:
// da lì viene il colore, e sopra ci passano le pennellate.

import type { Fotogramma, Luogo, NomeLuce, Penna } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { TAU, clamp, dado, lerp, liscio, mix, rgba } from "../../motore/numeri";
import { pennellata, sfuma } from "../../motore/pittura";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { TAVOLOZZE, tono } from "../../attrezzi/mondo/tavolozza";
import { aria, cieloVivo } from "../../attrezzi/mondo/tempesta";
import { tempoAria } from "../../attrezzi/mondo/vento";

const W = 3400;
const H = 1900;

// -------------------------------------------------------------- la prospettiva --
const F = 1750;
const GIU = 0.2; // quanto guarda in basso (radianti)
const DRONE = { v: -2900, h: 860 };
const co = Math.cos(GIU);
const si = Math.sin(GIU);
/** Dal terreno (u a destra, v lontano, h in alto) al quadro: [x, y, distanza]. */
function vedi(u: number, v: number, h: number): [number, number, number] {
  const a = v - DRONE.v;
  const b = h - DRONE.h;
  const z = a * co - b * si;
  return [W / 2 + (F * u) / z, H / 2 - (F * (a * si + b * co)) / z, z];
}
const ORIZZONTE = H / 2 - F * Math.tan(GIU);

// ----------------------------------------------------------------- il rilievo --
const caso = (() => {
  const r = dado(211);
  return Float32Array.from({ length: 4096 }, () => r());
})();
const reticolo = (i: number, j: number) => caso[(((i * 73 + j * 151) % 4096) + 4096) % 4096];
function rumore(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const a = liscio(x - i);
  const b = liscio(y - j);
  return lerp(lerp(reticolo(i, j), reticolo(i + 1, j), a), lerp(reticolo(i, j + 1), reticolo(i + 1, j + 1), a), b) * 2 - 1;
}
const onde = (x: number, y: number) => rumore(x, y) * 0.55 + rumore(x * 2.1 + 9, y * 2.1) * 0.28 + rumore(x * 4.3, y * 4.3 + 5) * 0.17;

/** Quanto siamo dentro il lago: positivo = acqua. */
function lago(u: number, v: number): number {
  const riva = -760 + 520 * onde(v * 0.0013 + 3, u * 0.0003) - v * 0.14 + Math.max(0, v - 2500) * 0.1;
  return riva - u;
}
function colle(u: number, v: number): number {
  const d = Math.hypot((u - 40) / 900, (v - 60) / 800) * (1 + 0.16 * onde(u * 0.0024, v * 0.0024));
  // ripida ai fianchi, tonda in cima, con la conca della pietra
  return 620 * Math.pow(liscio(1.22 - d), 1.15) - 34 * Math.exp(-(((u - 70) / 105) ** 2 + ((v + 40) / 85) ** 2));
}
function quota(u: number, v: number): number {
  const L = lago(u, v);
  // i monti: di là dal lago, a sinistra
  const m = clamp((v - 3300 + u * 0.25) / 3200) * clamp((900 - u) / 2600);
  const monti = m > 0 ? 1700 * m * (0.55 + 0.75 * Math.abs(onde(u * 0.00042 + 2, v * 0.00042))) + 260 * m * onde(u * 0.0016, v * 0.0016) : 0;
  if (L > 0 && monti < 24) return 0;
  const terra = 10 + 16 * onde(u * 0.0016, v * 0.0016) + 12 * clamp(-L / 200);
  return Math.max(0, Math.max(terra, monti) + colle(u, v) * clamp(-L / 120 + 0.1));
}
/** La collina fa ombra dall'altra parte del sole: è quella che la fa sembrare alta. */
function ombraDelColle(u: number, v: number, h: number, lato: number): number {
  let k = 0;
  for (let i = 1; i <= 9; i++) k = Math.max(k, colle(u + lato * i * 130, v + i * 26) + 10 - h - i * 130 * 0.42);
  return clamp(k / 60);
}
/** 0 = mondo del bosco … 1 = l'Aperto: il confine passa sopra la collina. */
const aperto = (u: number, v: number) => liscio((u - 60 + 190 * onde(u * 0.0021, v * 0.0021 + 7) + v * 0.05) / 420 + 0.5);

/** Il terreno dipinto a pennellate, dalla prospettiva vera. */
function dipingiTerra(luce: NomeLuce): HTMLCanvasElement {
  const T = TAVOLOZZE[luce];
  const t = tono(luce);
  const G = 0.5; // la guida è a metà grandezza
  const guida = contesto(tela(W * G, H * G));
  const colore = (u: number, v: number, z: number, h: number, sole: number): string => {
    let col: string;
    if (h <= 0.01) {
      const L = lago(u, v);
      col = sfuma(T.acqua, clamp(1.15 - z / 6500));
      col = mix(col, t("#a9c4a4"), clamp(1 - L / 46) * 0.55);
      col = mix(col, T.riflesso, clamp(onde(u * 0.0012, v * 0.006) - 0.25) * 0.8);
    } else {
      const k = aperto(u, v);
      const m = onde(u * 0.006, v * 0.006 + 20);
      const verde = mix("#5f8f48", "#93ad52", clamp(0.5 + m));
      const oro = mix("#d9b559", "#ecd084", clamp(0.5 + m * 0.35 + 0.35 * Math.sin(v * 0.0035 + u * 0.0011)));
      col = mix(verde, oro, k);
      // la collina ha erba sua: più viva del piano che ha intorno, così si stacca
      col = mix(col, mix("#4f8a42", "#b2b84c", liscio(clamp((u + 520) / 1100))), clamp(colle(u, v) / 90) * 0.92);
      col = mix(col, "#5d8699", clamp((h - 40) / 200) * clamp((z - 5200) / 1600) * 0.92);
      // la spiaggetta
      const L = lago(u, v);
      if (L > -26) col = mix(col, "#e2cf98", 0.7);
      col = t(mix(col, sole > 0.5 ? "#fff0b0" : "#2f4f56", clamp(Math.abs(sole - 0.5) * (sole > 0.5 ? 1.1 : 1.6), 0, 0.72)));
    }
    const velo = clamp((z - 3400) / 13000) * 0.75 + clamp((z - 9000) / 9000) * 0.3;
    // l'aria davanti ai monti è azzurra, quella sulla pianura è dorata
    return mix(col, mix(T.foschia.colore, t("#b4ccd8"), clamp(h / 160)), h > 200 ? velo * 0.75 : velo);
  };
  // la maglia: righe dal fondo a qui, larghe quanto il quadro
  const V: number[] = [];
  for (let v = 19000; v > -1900; v -= 5 + (v - DRONE.v) * 0.0062) V.push(v);
  const NU = 460;
  let prima: number[][] | null = null;
  let vp = V[0];
  for (const v of V) {
    const dv = Math.max(1, vp - v);
    vp = v;
    const largo = ((v - DRONE.v) * co + DRONE.h * si) * (W / F) * 0.56;
    const riga: number[][] = [];
    for (let i = 0; i <= NU; i++) {
      const u = (i / NU - 0.5) * 2 * largo;
      const h = quota(u, v);
      const [x, y, z] = vedi(u, v, h);
      riga.push([x * G, y * G, z, u, h]);
    }
    if (prima)
      for (let i = 0; i < NU; i++) {
        const a = riga[i];
        const b = riga[i + 1];
        const d = prima[i];
        const e = prima[i + 1];
        // quanto il pendio guarda il sole, che sta di lato e un poco dalla nostra parte (0,5 = in piano)
        const sx = riga[Math.max(0, i - 2)];
        const dx = riga[Math.min(NU, i + 3)];
        const hu = (dx[4] - sx[4]) / (dx[3] - sx[3]);
        const hv = (d[4] - a[4]) / dv;
        let sole = clamp(0.5 + ((-hu * 0.74 * T.lato + hv * 0.22 + 0.62) / Math.sqrt(1 + hu * hu + hv * hv) - 0.62) * 0.95);
        if (Math.abs(a[3]) < 2600 && Math.abs(v) < 1300) sole -= 0.3 * ombraDelColle(a[3], v, a[4], T.lato);
        guida.fillStyle = colore(a[3], v, a[2], a[4], sole);
        guida.beginPath();
        guida.moveTo(a[0] - 0.6, a[1] + 0.8);
        guida.lineTo(b[0] + 0.6, b[1] + 0.8);
        guida.lineTo(e[0] + 0.6, e[1] - 0.8);
        guida.lineTo(d[0] - 0.6, d[1] - 0.8);
        guida.fill();
      }
    prima = riga;
  }

  const k = tela(W, H);
  const c = contesto(k);
  c.drawImage(guida.canvas, 0, 0, W, H);
  const px = guida.getImageData(0, 0, guida.canvas.width, guida.canvas.height);
  const leggi = (x: number, y: number): string | null => {
    const i = ((Math.floor(y * G) * px.width + Math.floor(x * G)) * 4) | 0;
    if (!(px.data[i + 3] > 200)) return null;
    return `#${[0, 1, 2].map((j) => px.data[i + j].toString(16).padStart(2, "0")).join("")}`;
  };
  const r = dado(223);
  const P: number[][] = [];
  for (let i = 0; i < 30000; i++) P.push([r() * W, lerp(ORIZZONTE - 120, H, Math.pow(r(), 0.85))]);
  P.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of P) {
    const col = leggi(clamp(x, 0, W - 1), clamp(y, 0, H - 1));
    if (!col) continue;
    const v = clamp((y - ORIZZONTE) / (H - ORIZZONTE));
    pennellata(c, x, y, 16 + 54 * v, 3 + 10 * v, (r() - 0.5) * 0.5, col, r, 0.5);
  }

  // il bosco: chiome una per una, dal fondo a qui
  const A: number[][] = [];
  for (let i = 0; i < 60000; i++) {
    const v = -1900 + Math.pow(r(), 1.7) * 7000;
    const z = v - DRONE.v;
    const u = (r() * 2 - 1) * z * 1.05;
    const h = quota(u, v);
    if (h <= 1) continue;
    const macchia = onde(u * 0.0016 + 31, v * 0.0016) + 0.42 - aperto(u, v) * 1.35 - clamp(colle(u, v) / 150) * 1.1;
    if (r() > macchia * 1.9) continue;
    A.push([u, v, h, r()]);
  }
  A.sort((a, b) => b[1] - a[1]);
  for (const [u, v, h, q] of A) {
    const [x, y, z] = vedi(u, v, h);
    if (x < -30 || x > W + 30 || y > H + 60) continue;
    const s = (F / z) * (22 + 22 * q);
    const aria_ = clamp((z - 3000) / 11000) * 0.75;
    const abete = q < 0.4;
    c.globalAlpha = 0.3;
    c.fillStyle = "#26404a";
    c.beginPath();
    c.ellipse(x - s * 0.5 * T.lato, y, s * 0.8, s * 0.24, 0, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
    for (let j = 0; j < 4; j++) {
      const l = j / 3;
      c.fillStyle = mix(t(mix(mix(abete ? "#25503f" : "#33633a", "#4f6b35", q), mix(abete ? "#5d8f5c" : "#86a850", "#b0ae58", q * 0.6), l * (0.7 + 0.3 * Math.sin(q * 90)))), T.foschia.colore, aria_);
      c.beginPath();
      if (abete) {
        const b = s * 0.42 * (1 - l * 0.55);
        c.moveTo(x - b + s * 0.1 * l * T.lato, y - s * 0.3 * l);
        c.lineTo(x + s * 0.02, y - s * (0.7 + 0.7 * l));
        c.lineTo(x + b + s * 0.05 * l * T.lato, y - s * 0.3 * l);
        c.fill();
      } else {
        // chiome a ciuffi, non palline
        for (let g = 0; g < 3; g++) {
          const a = q * 40 + g * 2.1 + j;
          c.moveTo(x, y);
          c.ellipse(x + s * (0.12 * l * T.lato + 0.24 * Math.cos(a) * (1 - l * 0.4)), y - s * (0.42 + 0.2 * l + 0.16 * Math.sin(a)), s * 0.32 * (1 - l * 0.45), s * 0.24 * (1 - l * 0.4), a, 0, TAU);
        }
        c.fill();
      }
    }
  }
  // le canne lungo la riva
  for (let i = 0; i < 5200; i++) {
    const v = -1500 + Math.pow(r(), 1.4) * 4500;
    if (onde(v * 0.004 + 50, 2) < -0.12) continue; // qui la riva è nuda
    let u = -760 - v * 0.14;
    for (let j = 0; j < 12; j++) u += lago(u, v) * 0.8;
    u += (r() - 0.4) * 110;
    const [x, y, z] = vedi(u, v, 2);
    const s = (F / z) * (12 + 20 * r());
    c.strokeStyle = mix(t(mix("#8d8a44", "#e2c477", r())), T.foschia.colore, clamp((z - 3000) / 11000) * 0.7);
    c.lineWidth = Math.max(1, s * 0.12);
    c.globalAlpha = 0.85;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (r() - 0.4) * s * 0.4, y - s);
    c.stroke();
  }
  c.globalAlpha = 1;
  // sassi sulla collina, e la pietra piatta nella conca
  for (let i = 0; i < 46; i++) {
    const u = 40 + (r() + r() - 1) * 900;
    const v = 60 + (r() + r() - 1) * 760;
    const h = quota(u, v);
    if (colle(u, v) < 190) continue;
    const [x, y, z] = vedi(u, v, h);
    const s = (F / z) * (6 + 14 * r() * r());
    for (const [dx, col, g] of [[0, "#6f7376", 1], [0.25 * T.lato, "#c9c0a8", 0.55]] as const) {
      c.fillStyle = t(col);
      c.beginPath();
      c.ellipse(x + dx * s, y - s * 0.35, s * g, s * 0.55 * g, 0, 0, TAU);
      c.fill();
    }
  }
  const [sx, sy, sz] = vedi(70, -10, quota(70, -10));
  const s = F / sz;
  c.fillStyle = t("#5f6a48");
  c.beginPath();
  c.ellipse(sx, sy + 3 * s, 46 * s, 17 * s, 0, 0, TAU);
  c.fill();
  c.fillStyle = t("#d6caac");
  c.beginPath();
  c.ellipse(sx, sy, 40 * s, 14 * s, 0, 0, TAU);
  c.fill();
  return k;
}

/** Ombre di nuvole sul terreno, scintille sul lago, la mandria. */
function vivo({ c }: Penna, f: Fotogramma): void {
  const t = tempoAria(f);
  const T = TAVOLOZZE[f.fondale];
  const r = dado(331 + f.cielo);
  c.save();
  if (f.fondale !== "notteTempesta") {
    c.globalCompositeOperation = "multiply";
    for (let i = 0; i < 9; i++) {
      const v = lerp(-700, 6500, r());
      const L = 9000;
      const u = ((((r() * L + t * 26 * f.meteo.verso) % L) + L) % L) - L / 2;
      const [x, y, z] = vedi(u, v, 30);
      const R = (F / z) * (300 + 380 * r());
      c.save();
      c.translate(x, y);
      c.scale(R, R * 0.3);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "rgba(120,140,170,.42)");
      g.addColorStop(0.55, "rgba(120,140,170,.3)");
      g.addColorStop(1, "rgba(120,140,170,0)");
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    c.globalCompositeOperation = "source-over";
  }
  // l'acqua
  const q = dado(337);
  for (let i = 0; i < 420; i++) {
    const v = -900 + Math.pow(q(), 1.5) * 6500;
    const u = -500 - v * 0.14 - q() * 3900;
    const fase = q() * TAU;
    if (lago(u, v) < 60 || quota(u, v) > 0) continue;
    const [x, y, z] = vedi(u, v, 0);
    const s = F / z;
    const b = Math.pow(Math.max(0, Math.sin(t * 1.4 + fase)), 2);
    c.globalAlpha = b * (0.3 + 0.7 * f.meteo.luccichii);
    c.fillStyle = T.riflesso;
    c.beginPath();
    c.ellipse(x, y, 30 * s, 3.2 * s, 0, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  // la mandria: sassi in cammino
  const m = dado(347);
  c.fillStyle = rgba(tono(f.fondale)("#6a5c58"), 0.9);
  if (f.fondale !== "notteTempesta")
    for (let i = 0; i < 34; i++) {
      const g = i % 2;
      const u = 1500 + g * 900 + (m() + m() - 1) * 420 - (t % 400) * (5 + m() * 2);
      const v = 900 + g * 1500 + (m() + m() - 1) * 260;
      const [x, y, z] = vedi(u, v, quota(u, v));
      const s = (F / z) * 15;
      c.beginPath();
      c.ellipse(x, y - s * 0.4, s, s * 0.5, 0, 0, TAU);
      c.fill();
    }
  c.restore();
}

const CIELO = { w: W, h: H, or: ORIZZONTE + 24 };

export const luogo: Luogo = {
  id: "soglia_alto",
  misura: { w: W, h: H, cx: W / 2, cy: 900, z0: 0.62, zMin: 0.575 },
  // nessuno ci sta in piedi: è la cima della collina, per chi volesse metterci un punto lontano
  terra: () => 900,
  strati: [
    { id: "cielo", p: 0.6, dipingi: (l) => dipingiCielo(l, CIELO) },
    { id: "nuvole", p: 0.7, deriva: 2, dipingi: (l, n) => dipingiNuvole(l, n + 4, CIELO), vivo: (pn, f) => cieloVivo(pn, f, CIELO) },
    { id: "terra", p: 1, dipingi: dipingiTerra, vivo },
  ],
  aria,
};
