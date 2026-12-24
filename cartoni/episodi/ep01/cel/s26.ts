// s26 · Coda cantata: «Rocco e Zara». I due vanno a sud sotto il cielo enorme; canta la canzone, loro non muovono la bocca.
// I tagli seguono i versi (secondi da qui, misurati sul brano): 4.2 «lei così veloce», 10 «Rocco e Zara»,
// 15.6 il verso di lui, 18.4 il verso di lei, 21.3 «insieme il cammino», 27.1 «ci aspetta il cielo», 36 fine.
import { cammina, ombraSotto } from "../../../cel/cast/rocco/moto";
import { passoZara } from "../../../cel/cast/zara/posa";
import { luogo } from "../../../cel/luoghi/soglia_aperto/index";
import type { Attore, Istante, OmbraATerra, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { ombraZara } from "./incontro";
import { FINE, ombreLontane, vanno } from "./s25";
import { att, roccoSta, zaraSta } from "./tempesta";
import { diFianco, rigira } from "./rigiro";

const terra = luogo.terra;
/** Quanto dura s25: la coda continua la stessa strada. */
const PRIMA = 14;
const YAW = 1.2;
const [LONTANI, CORSA, TITOLO, LUI, LEI, INSIEME, CIELO] = [0, 1, 2, 3, 4, 5, 6];

/** Il passo lento della canzone, tutto di fila: ogni taglio ne prende un pezzo. */
const passo = (t: number) => diFianco(cammina(t, { da: -1, durata: 45, passi: 63, yaw: YAW }));
const strada = (i: Istante, t: number) => passo(t).dx - passo(i.taglio.da).dx;

/** Dove sono, taglio per taglio: lui parte da `x`, lei sta `lei` più avanti (o più indietro). */
const DOVE: Record<number, { x: number; lei: number; scala: number }> = {
  [CORSA]: { x: 1750, lei: 0, scala: 1 },
  [TITOLO]: { x: 1850, lei: 270, scala: 0.4 },
  [LUI]: { x: 2000, lei: 1700, scala: 1 },
  [LEI]: { x: 2000, lei: 720, scala: 1 },
  [CIELO]: { x: 1850, lei: 200, scala: 0.34 },
};

/** Lei arriva di corsa da dietro e lo passa, poi si rimette al passo davanti a lui. */
function avanti(i: Istante, t: number): number {
  if (i.taglio.n !== CORSA) return DOVE[i.taglio.n].lei;
  const u = Math.min(1, (t - i.taglio.da) / (i.taglio.a - i.taglio.da));
  return lerp(-1150, 700, 1 - (1 - u) ** 1.6);
}

function coppia(i: Istante, t: number): { xr: number; yr: number; xz: number; yz: number; suolo: number } {
  const { x, scala } = DOVE[i.taglio.n];
  const fatta = strada(i, t);
  const xr = x + fatta * scala;
  const oltre = avanti(i, t);
  const xz = xr + oltre;
  const su = scala < 1 ? 34 : 0;
  return { xr, yr: terra(xr) - su, xz, yz: terra(xz) - su + (scala < 1 ? 6 : 26), suolo: fatta + (oltre + 1150) / scala };
}

function due(i: Istante): Attore[] {
  const { n } = i.taglio;
  const { scala } = DOVE[n];
  const p = coppia(i, i.t);
  const T = passo(i.t);
  const [os, od] = T.posa.orecchie ?? [0, 0];
  const corre = n === CORSA ? 0.8 : 0;
  // davanti a lui, lei si volta a guardarlo: nel suo verso per tutto il tempo, altrove ogni tanto
  const volta = n === LEI ? rampa(i.t, i.taglio.da - 0.4, i.taglio.da + 0.6) : n === LUI ? 0.6 : 0;
  return [
    att("rocco", p.xr, p.yr, {
      ...roccoSta(i, [7.4, 17.3]),
      ...T.posa,
      testaYaw: n === LUI ? 0.75 : 1.0,
      testaPitch: (n === LUI ? 0.16 : 0.08) + (T.posa.testaPitch ?? 0),
      gx: 0.45,
      gy: n === LUI || n === CORSA ? 0.45 : 0,
      pena: 0,
      sorriso: 0.6,
      salita: -0.06,
      orecchie: [os + 0.05, od + 0.05],
    }, { scala }),
    att("zara", p.xz, p.yz, {
      ...zaraSta(i, [20.6]),
      inPiedi: 1,
      corsa: corre,
      passo: passoZara(p.suolo / Math.sin(YAW), corre) + 0.001,
      ampiezza: 0.95,
      yaw: YAW,
      testaYaw: lerp(0.95, -0.55, volta),
      testaPitch: -0.08 * volta - 0.03,
      gx: lerp(0.35, -0.5, volta),
      gy: -0.35 * volta,
      coda: 0.8,
      sorriso: 0.6,
    }, { scala }),
  ];
}

// ------------------------------------------------------- insieme, verso di noi --
const VERSO = 0.62;
const vengono = (i: Istante, t: number) => cammina(t, { da: i.taglio.da - 1, durata: i.taglio.a - i.taglio.da + 2, passi: 10, yaw: VERSO });
const QUI = { x: 2050, lei: 560 } as const;

function insieme(i: Istante): Attore[] {
  const T = vengono(i, i.t);
  const [os, od] = T.posa.orecchie ?? [0, 0];
  const y = terra(QUI.x) - 60 + T.dy;
  const occhiata = rampa(i.t, i.taglio.da + 1.2, i.taglio.da + 2) * (1 - rampa(i.t, i.taglio.da + 4, i.taglio.da + 4.8));
  return [
    att("rocco", QUI.x + T.dx, y, { ...roccoSta(i, [22.2]), ...T.posa, testaYaw: 0.5 + 0.15 * occhiata, testaPitch: 0.1 + 0.08 * occhiata + (T.posa.testaPitch ?? 0), gx: 0.2 + 0.4 * occhiata, gy: 0.5 * occhiata, pena: 0, sorriso: 0.6, orecchie: [os, od] }, { scala: T.scala }),
    att("zara", QUI.x + T.dx + QUI.lei * T.scala, y + 40 * T.scala, {
      ...zaraSta(i, [25.4]),
      inPiedi: 1,
      passo: passoZara(T.dx / Math.sin(VERSO) / T.scala) + 0.001,
      ampiezza: 0.9,
      yaw: VERSO,
      testaYaw: lerp(0.45, -0.45, occhiata),
      testaPitch: -0.1 * occhiata,
      gx: lerp(0.1, -0.5, occhiata),
      gy: -0.4 * occhiata,
      coda: 0.8,
      sorriso: 0.6,
    }, { scala: T.scala }),
  ];
}

function attori(i: Istante): Attore[] {
  if (i.taglio.n === LONTANI) return vanno(i, PRIMA + i.t);
  return i.taglio.n === INSIEME ? insieme(i) : due(i);
}

function ombre(i: Istante): OmbraATerra[] {
  const { n } = i.taglio;
  if (n === LONTANI) return ombreLontane(PRIMA + i.q);
  if (n === INSIEME) {
    const [r, z] = insieme({ ...i, t: i.q });
    return [...ombraSotto(r.x, r.y, VERSO), ...ombraZara(z.x, z.y)];
  }
  const p = coppia(i, i.q);
  const { scala: s } = DOVE[n];
  if (s === 1) return [...ombraSotto(p.xr, p.yr, YAW), ...ombraZara(p.xz, p.yz)];
  return [
    { x: p.xr - 75 * s, y: p.yr + 6, a: 425 * s, b: 40 * s, forza: 0.6 },
    { x: p.xz - 50 * s, y: p.yz + 4, a: 225 * s, b: 25 * s, forza: 0.6 },
  ];
}

export const regia: Regia = popola(rigira({
  luogo: "soglia_aperto",
  fondale: "tramonto",
  cielo: 3,
  mondoDa: 380 + PRIMA,
  tagli: [
    { fino: 4.3, primoPiano: false },
    { fino: 9.6 },
    { fino: 15.4, primoPiano: false },
    { fino: 18.3, fuoco: "figure" },
    { fino: 21.2, fuoco: "figure" },
    { fino: 27 },
    { fino: 99, primoPiano: false },
  ],
  camera(i) {
    const { n, u } = i.taglio;
    const va = DOVE[n] ? DOVE[n].x + strada(i, i.t) * DOVE[n].scala : 0;
    switch (n) {
      case LONTANI:
        return respiro(camTra(FINE, [2620, 860, 0.68], u, true), i.mondo);
      case CORSA:
        return respiro({ x: va + lerp(60, 230, u), y: 880, z: 0.74 }, i.mondo);
      case TITOLO:
        return respiro(camTra([2150, 720, 0.76], [2260, 705, 0.77], u, true), i.mondo);
      case LUI:
        return respiro({ x: va + 420, y: 715, z: lerp(1.4, 1.48, u) }, i.mondo);
      case LEI:
        return respiro({ x: va + 610, y: 890, z: lerp(1.2, 1.28, u) }, i.mondo);
      case INSIEME:
        return respiro(camTra([2370, 840, 0.84], [2580, 830, 0.78], u, true), i.mondo);
      default:
        return respiro(camTra([2080, 830, 1.0], [2450, 872, 0.62], u, true), i.mondo);
    }
  },
  luce: () => LUCI.tramonto,
  meteo: () => ({ vento: 0.35, luccichii: 0.6 }),
  attori,
  ombre,
}));
