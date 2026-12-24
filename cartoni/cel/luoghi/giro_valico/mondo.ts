// cartoni/cel/luoghi/giro_valico/mondo.ts — il cerchio di neve davanti al valico (ep12), da guardare da ogni parte.
//
// Il centro del cerchio sta in (0, 0). Rocco gli sta a −x, il Mastino a +x; dietro il Mastino le due rocce, e in mezzo
// il taglio dove si passa. La versione a strati è `valico`: stesse rocce, stessi monti, stessa neve.
// La luce del giorno è già nei colori: un mondo per ogni luce, `valico(luce)`.

import type { NomeLuce } from "../../motore/contratti";
import { contesto, tela } from "../../motore/inchiostro";
import { type P, TAU, clamp, dado, lerp, liscio, mix, rgba } from "../../motore/numeri";
import { pennellata } from "../../motore/pittura";
import { OR, PH, PW, type Pianta, type Volume } from "../../set/mondo";
import { montagna } from "../forterocca/comune/monti";
import { fiocchi } from "../neve_antica/comune/neve";
import { dipingiCielo, dipingiNuvole } from "../../attrezzi/mondo/cieli";
import { foschia } from "../../attrezzi/mondo/natura";
import { tono } from "../../attrezzi/mondo/tavolozza";
import { CERCHIO } from "../valico";
import { roccia } from "../valico/comune/roccia";

/** Quanto è largo il cerchio, dal centro. */
export const RAGGIO = CERCHIO.a;
/** Il taglio fra le rocce. */
const TAGLIO = [2750, -1500] as const;

// ------------------------------------------------------------- l'orizzonte --
/** I monti chiudono tutto il giro; la giunta della striscia è verso +z, dove non si guarda mai. */
function dipingiOrizzonte(l: NomeLuce): HTMLCanvasElement {
  const k = tela(PW, PH);
  const c = contesto(k);
  const F = { w: PW, h: PH, or: OR };
  c.drawImage(dipingiCielo(l, F), 0, 0, PW, PH);
  c.drawImage(dipingiNuvole(l, 5, F), 0, 0, PW, PH);
  const cime = (n: number, seme: number, alto: number): P[] => {
    const r = dado(seme);
    return Array.from({ length: n + 1 }, (_, i) => [((i + (i % n ? (r() - 0.5) * 0.4 : 0)) / n) * (PW + 200) - 100, OR - alto * (i % 2 ? 0.76 + r() * 0.3 : 0.46 + r() * 0.2)]);
  };
  montagna(c, l, { pts: cime(26, 7431, 330), base: OR + 20, seme: 7433, velo: 0.4, neve: 1.3, scala: 0.8 });
  montagna(c, l, { pts: cime(18, 7437, 210), base: OR + 40, seme: 7439, velo: 0.22, neve: 1.2, scala: 0.9 });
  const t = tono(l);
  const piede = c.createLinearGradient(0, OR - 46, 0, OR + 6);
  piede.addColorStop(0, rgba(t("#dbe5ef"), 0));
  piede.addColorStop(1, t("#dbe5ef"));
  c.fillStyle = piede;
  c.fillRect(0, OR - 46, PW, PH);
  foschia(c, l, PW, OR - 4, 60, 18);
  return k;
}

// --------------------------------------------------------------- il terreno --
const onda = (x: number, z: number) => Math.sin(x * 0.0031 + 1.4 * Math.sin(z * 0.0023)) + 0.8 * Math.sin(x * 0.0012 - z * 0.0052);
/** La pista: dal cerchio al taglio, e di qua da dove sono saliti loro due. 0…1 quanto è pestata. */
function pista(x: number, z: number): number {
  const u = clamp((x * TAGLIO[0] + z * TAGLIO[1]) / (TAGLIO[0] ** 2 + TAGLIO[1] ** 2), 0, 1.6);
  const di = Math.hypot(x - TAGLIO[0] * u, z - TAGLIO[1] * u);
  const giu = x < 0 ? Math.abs(z - 260 - 160 * Math.sin(x * 0.0011)) : 9999;
  return liscio(clamp((230 - Math.min(di, giu + 60)) / 120));
}
const terra = (l: NomeLuce) => {
  const t = tono(l);
  return (x: number, z: number, u: number): string => {
    const neve = mix("#a9bbd4", "#ffffff", clamp(0.6 + 0.16 * onda(x, z) + (u - 0.5) * 0.34));
    const pesta = mix("#a9b7ca", "#dde6f0", clamp(0.2 + u * 0.75));
    const d = Math.hypot(x, z) / RAGGIO + 0.018 * Math.sin(Math.atan2(z, x) * 7 + 1);
    // l'orlo del cerchio è neve spinta fuori: chiara di sopra, in ombra di dentro
    if (d > 1.06) return t(mix(neve, pesta, 0.8 * pista(x, z)));
    if (d > 1.02) return t(u < 0.75 ? "#ffffff" : "#c9d6e6");
    if (d > 0.985) return t(u < 0.6 ? "#9fb0c8" : "#c3d0e0");
    return t(pesta);
  };
};

// ------------------------------------------------------------- quello che sta su --
const SAGOME: readonly (readonly P[])[] = [
  [[40, 1200], [130, 800], [290, 580], [350, 290], [540, 70], [800, 30], [960, 180], [1010, 460], [1090, 720], [1130, 1200]],
  [[60, 1200], [90, 860], [170, 620], [180, 300], [370, 70], [700, 30], [900, 110], [1010, 340], [1060, 760], [1120, 1200]],
];
function semina(l: NomeLuce): Pianta[] {
  const t = tono(l);
  const r = dado(7441);
  const P: Pianta[] = [];
  /** un masso con la neve ai piedi */
  const masso = (sagoma: readonly P[], seme: number, w: number, h: number) => {
    const k = tela(w, h);
    const c = contesto(k);
    roccia(c, l, { sagoma, seme });
    const q = dado(seme + 1);
    for (let i = 0; i < w * 0.5; i++) {
      const u = q() * 2 - 1;
      pennellata(c, w / 2 + u * w * 0.46, h - 26 - q() * h * 0.05 * (1 - u * u), w * 0.09, h * 0.02, 0, t(mix("#c9d6e5", "#ffffff", q())), q, 0.75);
    }
    return k;
  };
  const alza = (sagoma: readonly P[], seme: number, x: number, z: number, h: number) => P.push({ x, z, h, img: masso(sagoma, seme, 1180, 1220), molle: 0, fase: 0, giu: 40 });
  alza(SAGOME[0], 7401, 1500, -2150, 1900);
  alza(SAGOME[1], 7403, 3500, -700, 2100);
  // altre, più lontane: il valico è una fila di denti
  alza(SAGOME[1], 7405, 3900, 1500, 1700);
  alza(SAGOME[0], 7407, 4700, -2900, 2000);
  alza(SAGOME[0], 7409, -2600, -3300, 1300);
  // sassi che spuntano dalla neve, mai nel cerchio
  const sasso = ([[[20, 150], [50, 70], [120, 26], [200, 40], [250, 90], [280, 150]], [[20, 150], [40, 90], [90, 50], [170, 30], [240, 80], [280, 150]]] as P[][]).map((s, i) => masso(s, 7411 + i * 2, 300, 170));
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU;
    const d = lerp(1500, 5200, r());
    const [x, z] = [Math.cos(a) * d, Math.sin(a) * d];
    if (pista(x, z) > 0) continue;
    P.push({ x, z, h: 90 + r() * 190, img: sasso[i % 2], molle: 0, fase: 0, giu: 14 });
  }
  return P;
}

/** I solchi della frenata: dove il Mastino si è piantato. */
const SOLCHI = [-120, -50, 40, 110].map((z, i) => ({ z, da: 880 - (i % 2) * 90, a: 300 + (i % 2) * 60 }));

export const valico = (l: NomeLuce): Volume => {
  const t = tono(l);
  return {
    base: t("#dbe5ef"),
    inizio: 0,
    orizzonte: () => dipingiOrizzonte(l),
    terra: terra(l),
    piante: () => semina(l),
    lontano(c, { V }, f) {
      const k = clamp(f.meteo.piena ?? 0);
      if (!k) return;
      c.save();
      c.lineCap = "round";
      for (const { z, da, a } of SOLCHI)
        for (const [dz, col, forza] of [[14, "#ffffff", 0.9], [0, "#8c9cb4", 0.8]] as const)
          for (let i = 0; i < 14; i++) {
            const [u, v] = [i / 14, (i + 1) / 14];
            const [p, q] = [V(lerp(da, a, u), 0, z + dz + 10 * Math.sin(u * 5)), V(lerp(da, a, v), 0, z + dz + 10 * Math.sin(v * 5))];
            if (p.d < 200 || q.d < 200) continue;
            c.globalAlpha = k * forza;
            c.strokeStyle = t(col);
            // schiacciato: è un solco nella neve, visto quasi di taglio
            c.lineWidth = Math.max(1.5, (4 + 8 * Math.sin(Math.PI * (0.1 + 0.8 * u))) * p.k);
            c.beginPath();
            c.moveTo(p.x, p.y);
            c.lineTo(q.x, q.y);
            c.stroke();
          }
      c.restore();
    },
    aria: (c, _q, f) => fiocchi({ c } as Parameters<typeof fiocchi>[0], f, { w: 1920, h: 1080, n: 46, seme: 7421, grandi: 5, forza: 0.6 }),
  };
};

export const mondo = valico("albaLavata");
