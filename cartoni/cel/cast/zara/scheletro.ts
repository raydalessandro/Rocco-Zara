// cartoni/cel/cast/zara/scheletro.ts — le ossa di Zara: dalla posa ai volumi, senza disegnare niente.
//
// È quello che tiene insieme il corpo. La schiena è UNA catena di sfere, dalla groppa alla
// nuca; le zampe nascono da punti di quella catena (spalla, anca) e arrivano a terra con due
// ossa di lunghezza fissa; la testa poggia sull'ultimo anello. Qualunque posa, e qualunque via
// di mezzo, resta attaccata per costruzione.
//
// Spazio del corpo: x di lato (+ = la sua sinistra), y in giù (0 = terra), z in avanti.
// Tutto puro: stessa posa, stesse ossa.

import { type P, TAU, clamp, lerp, liscio } from "../../motore/numeri";
import type { PosaZara } from "./posa";

type V = number[];
const piu = (a: P, b: P, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const meno = (a: P, b: P): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const punto = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lungo = (a: P) => Math.hypot(a[0], a[1], a[2]) || 1e-6;
const uno = (a: P): V => a.slice(0, 3).map((v) => v / lungo(a));

/** Una postura: dove stanno le ossa che contano. I lati si ricavano da `d` (−1, 1). */
interface Postura {
  /** groppa, anche, reni, costole, petto, base del collo, nuca: [x,y,z,r] */
  tronco: V[];
  /** attacchi e piedi: [distanza dal mezzo, y, z] */
  spalla: V;
  anca: V;
  davanti: V;
  dietro: V;
  /** il tallone, dal piede di dietro */
  tallone: V;
  coda: V[];
}

const IN_PIEDI: Postura = {
  tronco: [
    [0, -149, -90, 35],
    [0, -152, -64, 42],
    [0, -147, -20, 38],
    [0, -146, 26, 44],
    [0, -154, 64, 43],
    [0, -186, 88, 34],
    [0, -222, 106, 31],
  ],
  spalla: [25, -146, 62],
  anca: [24, -146, -62],
  davanti: [23, -17, 60],
  dietro: [26, -17, -86],
  tallone: [0, -31, -23],
  coda: [
    [0, -160, -112],
    [0, -146, -158],
    [0, -112, -190],
    [0, -72, -212],
    [0, -52, -250],
    [0, -72, -284],
  ],
};
const SEDUTA: Postura = {
  tronco: [
    [0, -42, -66, 38],
    [0, -56, -48, 48],
    [0, -90, -24, 45],
    [0, -128, 2, 44],
    [0, -160, 20, 42],
    [0, -196, 28, 34],
    [0, -230, 32, 31],
  ],
  spalla: [25, -146, 28],
  anca: [36, -56, -36],
  davanti: [23, -17, 48],
  dietro: [54, -16, 26],
  tallone: [-4, 2, -48],
  coda: [
    [-14, -26, -104],
    [-70, -17, -86],
    [-98, -15, -34],
    [-94, -15, 24],
    [-62, -15, 74],
    [-4, -15, 92],
    [46, -15, 82],
  ],
};
const ACQUATTATA: Postura = {
  tronco: [
    [0, -76, -92, 36],
    [0, -76, -66, 42],
    [0, -60, -20, 38],
    [0, -56, 28, 43],
    [0, -62, 66, 42],
    [0, -80, 96, 34],
    [0, -104, 120, 31],
  ],
  spalla: [30, -72, 60],
  anca: [32, -72, -60],
  davanti: [30, -17, 100],
  dietro: [44, -17, -36],
  tallone: [0, -8, -46],
  coda: [
    [0, -60, -122],
    [4, -30, -162],
    [12, -16, -206],
    [16, -14, -250],
    [8, -14, -292],
    [-12, -18, -326],
  ],
};
/** A ciambella: la schiena gira di lato, il muso torna verso la groppa, la coda chiude il cerchio. */
const DORME: Postura = {
  tronco: [
    [86, -38, 4, 36],
    [70, -48, -26, 46],
    [22, -52, -50, 45],
    [-34, -50, -44, 46],
    [-70, -47, -8, 43],
    [-66, -48, 30, 35],
    [-44, -54, 50, 31],
  ],
  spalla: [20, -40, 20],
  anca: [18, -40, 0],
  davanti: [22, -15, 84],
  dietro: [20, -15, 50],
  tallone: [0, 0, -46],
  coda: [
    [112, -24, 22],
    [116, -15, 62],
    [92, -14, 98],
    [50, -14, 120],
    [2, -14, 128],
    [-44, -14, 122],
  ],
};
/** La coda che corre: distesa dietro, a fare da timone. */
const CODA_CORSA: V[] = [
  [0, -160, -114],
  [0, -166, -160],
  [0, -156, -206],
  [0, -144, -250],
  [0, -142, -292],
  [0, -156, -330],
];
/** E la coda alta e tesa, dalla groppa. */
const CODA_ALTA: V[] = [
  [0, -10, -24],
  [0, -34, -62],
  [0, -78, -86],
  [0, -126, -88],
  [0, -170, -72],
  [0, -206, -48],
];

const mescola = (voci: readonly (readonly [V, number])[]): V => voci[0][0].map((_, i) => voci.reduce((s, [v, k]) => s + v[i] * k, 0));

/** Due ossa da A a B, col ginocchio dalla parte di `verso`. Se B è lontano le ossa si tirano: non si staccano mai. */
function dueOssa(A: P, B: P, l1: number, l2: number, verso: P): V {
  const ab = meno(B, A);
  const D = lungo(ab);
  const k = Math.max(1, D / (l1 + l2 - 0.5));
  const a = clamp((l1 * l1 * k * k - l2 * l2 * k * k + D * D) / (2 * D), -l1 * k, l1 * k);
  const h = Math.sqrt(Math.max(0, l1 * l1 * k * k - a * a));
  const u = uno(ab);
  const lato = uno(piu(verso, u, -punto(verso, u)));
  return piu(piu(A, u, a), lato, h);
}

export interface Zampa {
  /** −1 destra, 1 sinistra (sue) */
  d: -1 | 1;
  davanti: boolean;
  /** dall'attacco al piede: [x,y,z,r] */
  giunti: V[];
  /** la punta delle dita: [x,y,z,r] */
  punta: V;
  /** dove guardano le dita, e la loro parte di sopra */
  avanti: V;
  /** tocca terra? */
  poggia: boolean;
}
export interface Scheletro {
  tronco: V[];
  zampe: Zampa[];
  coda: V[];
  /** la nuca, dove si aggancia la testa */
  nuca: V;
  /** quanto è bassa la testa in più mentre va: la segue in ritardo */
  cenno: number;
}

/** Il piede nel ciclo: a terra va indietro a velocità costante, in aria torna avanti. */
export function piede(fase: number, appoggio: number, lunga: number, alta: number): { z: number; y: number; aria: number } {
  const f = ((fase % 1) + 1) % 1;
  if (f < appoggio) return { z: lunga * (0.5 - f / appoggio), y: 0, aria: 0 };
  const u = (f - appoggio) / (1 - appoggio);
  return { z: lunga * (liscio(u) - 0.5), y: -alta * Math.sin(Math.PI * u), aria: Math.sin(Math.PI * u) };
}

/** Le due andature. `sfasi`: dietro destra, davanti destra, dietro sinistra, davanti sinistra. */
const CAMMINO = { appoggio: 0.62, lunga: 85, alta: 24, sfasi: [0, 0.25, 0.5, 0.75] };
const CORSA = { appoggio: 0.34, lunga: 150, alta: 42, sfasi: [0, 0.46, 0.1, 0.58] };

export function scheletro(posa: PosaZara, t: number): Scheletro {
  const { inPiedi = 0, acquattata = 0, dorme = 0, corsa = 0, passo = 0, ampiezza = 1, frena = 0 } = posa;
  const { gonfia: g = 0, schiaccia = 0, alza = 0, collo = 0, coda = 0, resp = 0, yaw = 0.62 } = posa;
  // le posture, a pesi: quello che avanza è seduta
  const chieste = [clamp(inPiedi), clamp(acquattata), clamp(dorme)];
  const tot = Math.max(1, chieste[0] + chieste[1] + chieste[2]);
  const [kp, ka, kd] = chieste.map((k) => k / tot);
  const ks = 1 - kp - ka - kd;
  const M = (f: (p: Postura) => V) => mescola([[f(IN_PIEDI), kp], [f(ACQUATTATA), ka], [f(DORME), kd], [f(SEDUTA), ks]]);
  const va = passo === 0 ? 0 : clamp(ampiezza) * clamp(kp + ka);
  const fase = passo / TAU;
  const kc = clamp(corsa);

  // ---- la schiena
  const T = IN_PIEDI.tronco.map((_, i) => M((p) => p.tronco[i]));
  // il cammino: dondola appena, due volte per ciclo; la corsa: si raccoglie e si distende
  const su = Math.cos(2 * TAU * (fase - 0.06)) * 3.2 * va * (1 - kc);
  const ondeggia = Math.sin(TAU * (fase - 0.1)) * 4 * va * (1 - kc);
  const tende = Math.cos(TAU * (fase - 0.4)) * va * kc; // 1 distesa, −1 raccolta
  const becca = Math.sin(TAU * (fase - 0.42)) * va * kc; // le spalle vanno giù quando toccano davanti
  T.forEach((q, i) => {
    const u = i / 6;
    q[0] += ondeggia * Math.cos(u * 4.2);
    q[1] += su;
    q[1] -= va * kc * (6 + 9 * Math.abs(tende));
    q[1] += becca * lerp(-9, 11, clamp(u * 1.4));
    q[2] += tende * lerp(-22, 17, clamp(u * 1.5));
    if (i === 1) q[1] += tende * -3;
    if (i === 2 || i === 3) q[1] += tende * 11;
    // la frenata: il peso torna indietro
    q[2] -= frena * lerp(8, 24, clamp(u * 1.5));
    q[1] += frena * lerp(26, -4, clamp(u * 1.5));
    // si appiattisce; il petto in fuori
    q[1] += schiaccia * lerp(0, 24, clamp(u * 1.5)) * (1 - kd);
    if (i >= 3 && i <= 5) q[2] += g * [6, 9, 5][i - 3];
    if (i >= 5) q[1] -= g * (i === 5 ? 3 : 7);
    q[3] += (i === 2 || i === 3 ? 1.6 : i === 4 ? 1 : 0) * resp;
    q[3] *= 1 + g * [0.05, 0.05, 0.04, 0.07, 0.13, 0.24, 0.24][i];
  });
  // il collo gira attorno al petto: giù ad annusare, o bene alto
  const cl = clamp(collo - 0.4 * va * kc, -1, 1); // chi corre allunga il collo in avanti
  if (cl) {
    const a = cl < 0 ? -cl * lerp(1.5, 0.85, ks) : -cl * 0.32;
    const [, py, pz] = T[4];
    for (const [i, k] of [
      [5, 0.55],
      [6, 1],
    ]) {
      const q = T[i];
      const c = Math.cos(a * k);
      const s = Math.sin(a * k);
      const y = q[1] - py;
      const z = q[2] - pz;
      q[1] = py + y * c + z * s;
      q[2] = pz - y * s + z * c + (cl < 0 ? -cl * 16 * k : 0);
    }
  }

  // ---- le zampe
  const fermo = { petto: M((p) => p.tronco[4]), anche: M((p) => p.tronco[1]) };
  const vicina = yaw > 0 ? -1 : 1;
  const zampa = (davanti: boolean, d: -1 | 1): Zampa => {
    const n = (d < 0 ? 0 : 2) + (davanti ? 1 : 0);
    const largo = (v: V): V => [v[0] * d, v[1], v[2]];
    const anello = davanti ? 4 : 1;
    // l'attacco segue l'anello della schiena da cui nasce
    const mossa = meno(T[anello], davanti ? fermo.petto : fermo.anche);
    const centro = M((p) => [p.tronco[anello][0], 0, 0]);
    const A = piu(piu(largo(M((p) => (davanti ? p.spalla : p.anca))), centro), mossa);
    let piede0 = piu(largo(M((p) => (davanti ? p.davanti : p.dietro))), centro);
    // chi dorme tiene le zampe raccolte dentro la ciambella
    if (kd > 0) piede0 = piu(piede0, davanti ? [26 * kd, 0, 0] : [-26 * kd, 0, 0]);
    const w = piede(fase - CAMMINO.sfasi[n], CAMMINO.appoggio, CAMMINO.lunga, CAMMINO.alta);
    const r = piede(fase - CORSA.sfasi[n], CORSA.appoggio, CORSA.lunga, CORSA.alta);
    const dz = lerp(w.z, r.z + (davanti ? 16 : -4), kc) * va;
    const dy = lerp(w.y, r.y, kc) * va;
    const aria = lerp(w.aria, r.aria, kc) * va;
    let F = piu(piede0, [0, dy, dz]);
    F = piu(F, davanti ? [d * 4 * frena, 0, 52 * frena] : [d * 5 * frena, 0, 44 * frena]);
    F[0] = lerp(F[0], F[0] * 0.8, va * (1 - kc));
    let giu = aria * (davanti ? 1.05 : 0.8); // le dita che ricadono
    const su = davanti && d === vicina ? clamp(alza, 0, 1.2) : 0;
    if (su > 0) {
      F = piu(F, [-d * 4 * su, -62 * su, 34 * su]);
      giu += 0.75 * su;
    }
    const av: V = [0, Math.sin(giu), Math.cos(giu)];
    if (davanti) {
      const polso = piu(F, [0, lerp(-24, -20, aria), lerp(-5, -13, clamp(aria + su))]);
      const gomito = dueOssa(A, polso, 62, 66, [d * lerp(0.12, 0.55, ka), 0, -1]);
      return {
        d,
        davanti,
        giunti: [[...A, 31], [...gomito, 21], [...polso, 15.5], [...F, 17]],
        punta: [...piu(F, av, 15), 16.5],
        avanti: av,
        poggia: aria < 0.02 && su < 0.02,
      };
    }
    const tl = M((p) => p.tallone);
    const spinge = (kc * 0.5 + 0.35) * va * clamp(-dz / 60, 0, 1);
    const al = clamp(aria * 0.5 + spinge, 0, 0.9);
    const c = Math.cos(al);
    const s = Math.sin(al);
    // il tallone si alza quando la zampa spinge e quando torna avanti
    const tallone = piu(F, [tl[0] * d, tl[1] * c + tl[2] * s, tl[2] * c - tl[1] * s]);
    const ginocchio = dueOssa(A, tallone, 63, 61, [d * lerp(0.22, 0.5, ks + ka + kd), -0.15, 1]);
    const grossa = lerp(36, 44, ks);
    return {
      d,
      davanti,
      giunti: [[...A, grossa], [...ginocchio, lerp(25, 33, ks)], [...tallone, 13.5], [...F, 16.5]],
      punta: [...piu(F, av, 15), 16],
      avanti: av,
      poggia: aria < 0.02,
    };
  };
  const zampe = [zampa(false, -1), zampa(false, 1), zampa(true, -1), zampa(true, 1)];

  // ---- la coda: parte dalla groppa, qualunque cosa faccia la groppa
  const G = T[0];
  const alta = clamp(coda, 0, 1.25);
  const salto = meno(G, M((p) => p.tronco[0]));
  const sei = (C: V[]) => (C.length === 7 ? C.slice(1) : C);
  const C = CODA_ALTA.map((q, i) => {
    let r = mescola([
      [IN_PIEDI.coda[i].map((v, j) => lerp(v, CODA_CORSA[i][j], va * kc)), kp],
      [ACQUATTATA.coda[i], ka],
      [DORME.coda[i], kd],
      [sei(SEDUTA.coda)[i], ks],
    ]);
    // la groppa la porta con sé: tutta all'attacco, meno verso la punta
    r = r.map((v, j) => v + salto[j] * lerp(1, 0.45, i / 5));
    r = r.map((v, j) => lerp(v, G[j] + q[j], alta));
    const libera = i / 5;
    const onda = Math.sin(t * 1.5 - i * 0.75) * libera;
    const battuta = Math.sin(TAU * fase * (kc > 0.5 ? 1 : 2) - i * 0.9) * libera * va;
    const kq = 1 - ks - kd + alta * (ks + kd); // avvolta sta quasi ferma: si muove solo la punta
    r[0] += onda * lerp(0, 15, clamp(kq));
    r[1] += onda * 4 * clamp(kq) + battuta * lerp(5, 15, kc);
    if (i === 5) r[1] -= Math.max(0, Math.sin(t * 1.1)) * 7 * (1 - clamp(kq)) * (1 - kd);
    r[1] = Math.min(r[1], -13.5);
    return r;
  });
  const seduta0 = mescola([[G.slice(0, 3), 1 - ks * (1 - alta)], [SEDUTA.coda[0], ks * (1 - alta)]]);
  const r = (u: number) => lerp(15.5, 12.5, u) * (1 + g * 0.4);
  const codaOssa = [[...seduta0, 16], ...C.map((q, i) => [...q, r(i / 5)])];

  return { tronco: T, zampe, coda: codaOssa, nuca: T[6], cenno: Math.cos(2 * TAU * (fase - 0.2)) * 0.05 * va * (1 - kc) + Math.sin(TAU * (fase - 0.5)) * 0.1 * va * kc };
}
