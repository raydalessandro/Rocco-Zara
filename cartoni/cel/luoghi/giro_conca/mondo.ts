// cartoni/cel/luoghi/giro_conca/mondo.ts — la conca in cima alla Soglia, attorno alla pietra segnata (ep01), da guardare da ogni parte.
//
// La pietra sta in (0, 0): Zara le sta a −x, sotto il bordo di roccia, Rocco a +x. Guardando verso −z si ha la vista
// della versione a strati, `soglia_conca`: i monti e i laghi a sinistra, l'Aperto a destra. Stessa roccia, stessi verdi.

import type { NomeLuce } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { TAU, clamp, dado, lerp, liscio, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { OR, type Oggetto, PH, PW, type Pianta, type Volume, ciuffo } from "../../set/mondo";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { dipingiLontano } from "../soglia/comune/lontano";
import { type Masso, masso } from "../../attrezzi/mondo/natura";
import { TAVOLOZZE } from "../../attrezzi/mondo/tavolozza";
import { VERDI, riparo } from "../soglia_conca";

const LUCE: NomeLuce = "giorno";

// ------------------------------------------------------------- l'orizzonte --
/** L'Aperto comincia un poco a destra di chi guarda verso −z. */
function dipingiOrizzonte(): HTMLCanvasElement {
  const k = tela(PW, PH);
  const c = contesto(k);
  // la camera del set ingrandisce la striscia: cielo e cumuli si stringono, e nel quadro tornano grandi come nella
  // versione a strati, con l'azzurro in alto
  const Q = 0.62;
  const cielo = dipingiCielo(LUCE, { w: PW, h: PH, or: OR });
  c.drawImage(cielo, 0, 0, cielo.width, 4, 0, 0, PW, OR * (1 - Q) + 1);
  c.drawImage(cielo, 0, OR * (1 - Q), PW, PH * Q);
  // il cielo di nuvole si ripete senza giunta
  const N = 3;
  const nuvole = dipingiNuvole(LUCE, 7, { w: PW / N / Q, h: PH / Q, or: OR / Q });
  for (let i = 0; i < N; i++) c.drawImage(nuvole, (i * PW) / N, 0, PW / N, PH);
  c.drawImage(dipingiLontano(LUCE, { w: PW, h: PH, or: OR, riva: PW / 2 }), 0, 0);
  const aria = TAVOLOZZE[LUCE].foschia.colore;
  const g = c.createLinearGradient(0, OR - 50, 0, OR + 90);
  for (const [q, v] of [[0, 0], [0.4, 0.25], [1, 0]]) g.addColorStop(q, rgba(aria, v));
  c.fillStyle = g;
  c.fillRect(0, OR - 50, PW, 140);
  return k;
}

// --------------------------------------------------------------- il terreno --
const onda = (x: number, z: number) => Math.sin(x * 0.0023 + 1.3 * Math.sin(z * 0.0016)) * 0.6 + Math.sin(z * 0.0037 + x * 0.0012) * 0.4;
/** La pietra: piatta, mezzo affondata. */
const [LARGA, FONDA, ALTA] = [330, 210, 20];
const orlo = (a: number) => 0.95 + 0.05 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 7 + 2);
/** 1 sul bordo della pietra. */
const daPietra = (x: number, z: number) => Math.hypot(x / LARGA, z / FONDA) / orlo(Math.atan2(z / FONDA, x / LARGA));
/** Dove il riparo tocca terra. */
const RIPARO = { x: -900, z: -430 } as const;
const nuda = (x: number, z: number) => liscio(clamp(1.5 - Math.hypot((x - RIPARO.x - 120) / 430, (z - RIPARO.z - 60) / 250)));

function terra(x: number, z: number, u: number): string {
  const prato = mix(mix(VERDI.ombra, VERDI.sole, clamp(0.42 + 0.3 * onda(x * 1.5, z * 1.4) + (u - 0.5) * 0.45)), VERDI.secco, u > 0.88 ? 0.35 : 0);
  // oltre l'orlo della conca il prato si fa più chiaro e più secco: è già l'Aperto
  const via = liscio(clamp((Math.hypot(x, z) - 2600) / 3200));
  const erba = mix(prato, "#c9b768", 0.55 * via);
  const p = daPietra(x, z);
  if (p < 1.12) return mix("#45582f", erba, clamp((p - 1) / 0.12) * 0.7);
  return mix(erba, mix("#6d5c48", "#8f7c5e", u), nuda(x, z));
}

// ------------------------------------------------------------- quello che sta su --
function semina(): Pianta[] {
  const r = dado(1231);
  const tinte = 5;
  const verdi = Array.from({ length: tinte }, (_, i) => mix(VERDI.ombra, mix(VERDI.sole, VERDI.secco, 0.3), i / (tinte - 1)));
  const erbe = verdi.map((v, i) => [1, 2, 3, 4].map((s) => ciuffo(v, 300 + i * 10 + s)));
  const fiori = verdi.map((v, i) => ["#fffaf0", "#a9a4e6"].map((f, j) => ciuffo(v, 300 + i * 10 + j + 5, f)));
  const P: Pianta[] = [];
  for (let i = 0; i < 22000; i++) {
    const a = r() * TAU;
    const d = 3300 * Math.pow(r(), 0.62);
    const [x, z] = [Math.cos(a) * d, Math.sin(a) * d];
    if (daPietra(x, z) < 1.06 || nuda(x, z) > 0.4) continue;
    const t = clamp(Math.round((0.5 + 0.4 * onda(x * 1.5, z * 1.4)) * (tinte - 1) + (r() - 0.5) * 1.8), 0, tinte - 1);
    // attorno alla pietra e alle zampe è più bassa
    const h = (20 + 40 * Math.pow(r(), 1.5)) * lerp(0.6, 1, clamp((d - 500) / 500)) * Math.sqrt(clamp((3300 - d) / 1300));
    P.push({ x, z, h, img: r() < 0.04 ? fiori[t][(r() * 2) | 0] : erbe[t][(r() * 4) | 0], molle: 0.2, fase: r() * TAU });
  }
  const casa = tela(1300, 860);
  const c = contesto(casa);
  c.translate(-150, -390);
  riparo(c, LUCE);
  P.push({ x: RIPARO.x, z: RIPARO.z, h: 860, img: casa, molle: 0, fase: 0, giu: 40, sfuma: 200 });
  const sasso = (x: number, z: number, m: Pick<Masso, "w" | "h" | "seme">) => {
    const k = tela(m.w * 2.3, m.h * 1.5);
    masso(contesto(k), LUCE, { x: m.w * 1.15, y: m.h * 1.38, ...m });
    P.push({ x, z, h: m.h * 1.5, img: k, molle: 0, fase: 0, giu: m.h * 0.16 });
  };
  sasso(1250, -900, { w: 170, h: 130, seme: 66 });
  sasso(1560, -700, { w: 90, h: 64, seme: 69 });
  sasso(-1700, 300, { w: 150, h: 130, seme: 62 });
  sasso(500, -2300, { w: 100, h: 70, seme: 73 });
  sasso(2300, 700, { w: 130, h: 96, seme: 74 });
  sasso(-300, 1900, { w: 120, h: 90, seme: 63 });
  return P;
}

// ----------------------------------------------------------- la pietra segnata --
const CONCHE = ([[5, -0.52, -0.42, 0.155], [8, -0.62, 0.05, 0.15], [4, 0.02, 0.48, 0.15]] as const).flatMap(([n, u0, v, passo]) =>
  Array.from({ length: n }, (_, i) => [(u0 + i * passo) * LARGA, (v + 0.06 * Math.sin(i * 0.55 + n)) * FONDA] as const),
);
const pietra: Oggetto = {
  x: 0,
  z: 0,
  dipingi(c, { V }) {
    const giro = (k: number, su: number, x0 = 0, z0 = 0, rx = LARGA, rz = FONDA, liscia = false) => {
      c.beginPath();
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * TAU;
        const q = k * (liscia ? 1 : orlo(a));
        const p = V(x0 + Math.cos(a) * rx * q, su, z0 + Math.sin(a) * rz * q);
        if (i) c.lineTo(p.x, p.y);
        else c.moveTo(p.x, p.y);
      }
      c.closePath();
    };
    if (V(0, 0, FONDA).d < 160 || V(0, 0, -FONDA).d < 160) return;
    c.save();
    giro(1.05, 0);
    c.fillStyle = "rgba(40,54,34,.45)";
    c.fill();
    for (let i = 0; i <= 6; i++) {
      giro(1, (ALTA * i) / 6);
      c.fillStyle = mix("#5b5a5a", "#8a8272", i / 6);
      c.fill();
    }
    c.fillStyle = "#bdb299";
    c.fill();
    c.clip();
    // le pennellate stanno ferme sulla pietra
    const r = dado(131);
    for (let i = 0; i < 260; i++) {
      const [u, v] = [r() * 2 - 1, r() * 2 - 1];
      const p = V(u * LARGA, ALTA, v * FONDA);
      const s = clamp(0.5 + u * 0.35 - v * 0.2 + (r() - 0.5) * 0.5);
      pennellata(c, p.x, p.y, (40 + r() * 50) * p.k, (7 + r() * 6) * p.k, (r() - 0.5) * 0.3, mix("#9b917d", "#ddd2b4", s), r, 0.4);
    }
    for (const [x, z] of CONCHE) {
      giro(1, ALTA, x, z, 15, 15, true);
      c.fillStyle = "#857b69";
      c.fill();
      giro(0.84, ALTA, x, z + 3, 15, 13, true);
      c.fillStyle = "#a0957f";
      c.fill();
    }
    c.restore();
  },
};

export const mondo: Volume = {
  base: "#c8bf86",
  inizio: 0,
  orizzonte: dipingiOrizzonte,
  terra,
  piante: semina,
  oggetti: [pietra],
};
