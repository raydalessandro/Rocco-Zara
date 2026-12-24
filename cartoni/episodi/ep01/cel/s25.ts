// s25 · Partirono (p.19): il sole basso, il cielo enorme. Lei torna indietro di un passo, posa la zampa sulla pietra, e lo raggiunge.
import { cammina, ombraSotto } from "../../../cel/cast/rocco/moto";
import { passoZara } from "../../../cel/cast/zara/posa";
import { luogo } from "../../../cel/luoghi/soglia_aperto/index";
import type { Attore, Cosa, Istante, OmbraATerra, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { ombraZara } from "./incontro";
import { att, roccoSta, zaraSta } from "./tempesta";
import { diFianco, rigira } from "./rigiro";

const terra = luogo.terra;
const PIETRA = 1;
const LONTANI = 2;
const YAW = 1.2;
/** I passi del copione, al secondo. */
const RITMO = 1.76;
const DA = 1750;
const DIETRO = 760;
const TAVOLA = { x: 2600, y: 950 } as const;
/** Lontani: piccoli, sull'orlo del versante. */
const PICCOLI = 0.4;
const LA = 2500;
/** Lo stacco dalla pietra al campo lungo. */
const DALLA_PIETRA = 10.4;

/** Dove arriva la camera: da qui riparte la coda. */
export const FINE = [2560, 880, 0.62] as const;

const passo = (t: number) => diFianco(cammina(t, { da: -1, durata: 26, passi: Math.round(26 * RITMO), yaw: YAW }));
const dolce = (i: Istante) => rampa(i.t, i.taglio.a - 1.5, i.taglio.a - 0.7);

function vicini(i: Istante): Attore[] {
  const T = passo(i.t);
  const [os, od] = T.posa.orecchie ?? [0, 0];
  const R = roccoSta(i, [2.3, 5.8]);
  const Z = zaraSta(i, [3.1]);
  const xr = DA + T.dx;
  // lei rallenta, si ferma, si volta verso la collina
  const f = dolce(i);
  const t0 = i.taglio.a - 1.5;
  const resta = passo(Math.min(i.t, t0)).dx + (i.t > t0 ? (passo(t0 + 0.8).dx - passo(t0).dx) * (f - 0.5 * f * f) : 0);
  const xz = DA - DIETRO + resta;
  return [
    att("rocco", xr, terra(xr), { ...R, ...T.posa, testaYaw: 1.0, testaPitch: 0.08 + (T.posa.testaPitch ?? 0), gx: 0.4, gy: 0.1, pena: 0, sorriso: 0.45, salita: -0.06, orecchie: [os + 0.05, od + 0.05] }),
    att("zara", xz, terra(xz), {
      ...Z,
      inPiedi: 1,
      passo: passoZara(resta / Math.sin(YAW)) + 0.001,
      ampiezza: 0.95 * (1 - f),
      yaw: YAW,
      testaYaw: lerp(0.95, -0.5, f),
      testaPitch: -0.03,
      gx: lerp(0.35, -0.45, f),
      gy: 0,
      coda: 0.7,
      sorriso: 0.45 - 0.2 * f,
    }),
  ];
}

/** Sul versante che scende a sud: lui va, lei lo raggiunge di corsa e poi si mette al passo. */
function lontani(t: number): { xr: number; xz: number; stradaZ: number } {
  const u = t - DALLA_PIETRA;
  const xr = LA + (passo(t).dx - passo(DALLA_PIETRA).dx) * PICCOLI;
  const v = Math.min(1, u / 2.4);
  const dietro = lerp(900, 330, v * (2 - v));
  return { xr, xz: xr - dietro, stradaZ: (xr - dietro - (LA - 900)) / PICCOLI };
}

function attori(i: Istante): Attore[] {
  if (i.taglio.n === PIETRA) return [];
  return i.taglio.n === LONTANI ? vanno(i, i.t) : vicini(i);
}

/** I due piccoli che vanno a sud, `t` secondi dopo l'inizio di s25: servono anche alla coda (s26). */
export function vanno(i: Istante, t: number): Attore[] {
  const L = lontani(t);
  const T = passo(t);
  return [
    att("rocco", L.xr, terra(L.xr) - 36, { ...roccoSta(i), ...T.posa, testaYaw: 1.0, testaPitch: 0.08, gx: 0.4, gy: 0, sorriso: 0.4, salita: -0.06 }, { scala: PICCOLI }),
    att("zara", L.xz, terra(L.xz) - 30, { ...zaraSta(i), inPiedi: 1, corsa: 0.5, passo: passoZara(L.stradaZ, 0.5) + 0.001, ampiezza: 0.9, yaw: YAW, testaYaw: 1.0, testaPitch: -0.05, gx: 0.4, gy: 0, coda: 0.9, sorriso: 0.6 }, { scala: PICCOLI }),
  ];
}

export function ombreLontane(t: number): OmbraATerra[] {
  const L = lontani(t);
  return [{ x: L.xr - 30, y: terra(L.xr) - 30, a: 170, b: 16, forza: 0.6 }, { x: L.xz - 20, y: terra(L.xz) - 26, a: 90, b: 10, forza: 0.6 }];
}

function cose(i: Istante): Cosa[] {
  if (i.taglio.n !== PIETRA) return [];
  // un momento solo: si posa, sente, si alza e va
  const u = i.q - i.taglio.da;
  const fine = i.taglio.a - i.taglio.da;
  const alza = 1 - rampa(u, 0.25, 0.85) + rampa(u, fine - 0.6, fine);
  return [
    { tipo: "pietra", piano: "dietro", dati: { ...TAVOLA } },
    { tipo: "zampa", dati: { x: TAVOLA.x - 60, y: TAVOLA.y + 20, angolo: 0.5, alza, preme: 0.8 * rampa(u, 0.8, 1.2) * (1 - rampa(u, fine - 0.9, fine - 0.6)) } },
  ];
}

export const regia: Regia = popola(rigira(dopoAttesa("s25", {
  luogo: "soglia_aperto",
  fondale: "tramonto",
  cielo: 3,
  mondoDa: 380,
  tagli: [{ fino: 7.3 }, { fino: DALLA_PIETRA, fuoco: "figure", primoPiano: false }, { fino: 99 }],
  camera(i) {
    const { n, u } = i.taglio;
    if (n === PIETRA) return camTra([TAVOLA.x - 60, TAVOLA.y + 10, 1.2], [TAVOLA.x - 20, TAVOLA.y - 10, 1.32], u, true);
    if (n === LONTANI) return respiro(camTra([2480, 900, 0.72], FINE, u, true), i.mondo);
    return respiro({ x: DA - 240 + passo(i.t).dx * 0.92, y: lerp(900, 890, u), z: lerp(0.82, 0.66, rampa(u, 0, 1)) }, i.mondo);
  },
  luce: () => LUCI.tramonto,
  meteo: () => ({ vento: 0.35, luccichii: 0.6 }),
  attori,
  cose,
  ombre(i) {
    if (i.taglio.n === PIETRA) return [];
    if (i.taglio.n === LONTANI) {
      return ombreLontane(i.q);
    }
    const [r, z] = vicini({ ...i, t: i.q });
    return [...ombraSotto(r.x, r.y, YAW), ...ombraZara(z.x, z.y)];
  },
}), [
  { chi: "zara", gesto: "malinconia", su: "i regni", forza: 0.6 },
]));
