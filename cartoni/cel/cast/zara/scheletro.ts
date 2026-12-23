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
/** Sul bordo, a guardare giù: le zampe davanti ferme, il petto scende in mezzo, il collo va oltre. */
const SPORGE: Postura = {
  tronco: [
    [0, -146, -84, 35],
    [0, -147, -58, 42],
    [0, -134, -14, 38],
    [0, -119, 32, 44],
    [0, -112, 72, 43],
    [0, -112, 112, 34],
    [0, -100, 146, 31],
  ],
  spalla: [26, -106, 68],
  anca: [24, -141, -56],
  davanti: [22, -17, 86],
  dietro: [28, -17, -80],
  tallone: [0, -31, -23],
  coda: [
    [0, -158, -106],
    [0, -166, -150],
    [0, -166, -196],
    [0, -170, -240],
    [0, -186, -278],
    [0, -212, -302],
  ],
};
/** Seduta male: tutta su un'anca, la schiena fa una curva e la coda resta dove è caduta. */
const STORTA: Postura = {
  tronco: [
    [20, -40, -60, 38],
    [20, -53, -42, 48],
    [10, -84, -24, 45],
    [-6, -116, -2, 44],
    [-16, -142, 18, 42],
    [-14, -174, 32, 34],
    [-4, -204, 42, 31],
  ],
  spalla: [25, -130, 24],
  anca: [35, -53, -32],
  davanti: [24, -17, 44],
  dietro: [50, -16, 30],
  tallone: [-4, 2, -48],
  coda: [
    [-22, -22, -96],
    [-62, -16, -122],
    [-106, -15, -128],
    [-146, -15, -110],
    [-172, -15, -74],
    [-178, -15, -34],
  ],
};
/** Dove finiscono le zampe quando si siede male, in più: [dietro destra, davanti destra, dietro sinistra, davanti sinistra]. */
const STORTE: V[] = [
  [36, 0, 20],
  [-8, 0, 8],
  [24, 0, 12],
  [8, 0, -10],
];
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
  /** dove sta l'involto quando è slacciato, a terra */
  daToccare?: V;
}

/** Il piede nel ciclo: a terra va indietro a velocità costante, in aria torna avanti. */
export function piede(fase: number, appoggio: number, lunga: number, alta: number): { z: number; y: number; aria: number } {
  const f = ((fase % 1) + 1) % 1;
  if (f < appoggio) return { z: lunga * (0.5 - f / appoggio), y: 0, aria: 0 };
  const u = (f - appoggio) / (1 - appoggio);
  return { z: lunga * (liscio(u) - 0.5), y: -alta * Math.sin(Math.PI * u), aria: Math.sin(Math.PI * u) };
}

/** Il piede che non suona: si alza, arriva, aspetta che il peso sia pronto, e solo allora scende. */
function piedeLeggero(fase: number, { appoggio, lunga, alta }: { appoggio: number; lunga: number; alta: number }): { z: number; y: number; aria: number } {
  const f = ((fase % 1) + 1) % 1;
  if (f < appoggio) return { z: lunga * (0.5 - f / appoggio), y: 0, aria: 0 };
  const u = (f - appoggio) / (1 - appoggio);
  const su = liscio(clamp(u / 0.35)) * (1 - liscio(clamp((u - 0.62) / 0.38)));
  return { z: lunga * (liscio(clamp(u / 0.7)) - 0.5), y: -alta * su, aria: su };
}

/** Le andature. `sfasi`: dietro destra, davanti destra, dietro sinistra, davanti sinistra. */
const CAMMINO = { appoggio: 0.62, lunga: 85, alta: 24, sfasi: [0, 0.25, 0.5, 0.75] };
const LEGGERO = { appoggio: 0.78, lunga: 62.4, alta: 27, sfasi: [0, 0.25, 0.5, 0.75] };
const CORSA = { appoggio: 0.34, lunga: 150, alta: 42, sfasi: [0, 0.46, 0.1, 0.58] };

/** Il passo di chi va tra il cammino e la corsa (0…1): un'andatura sola, con la falcata di `passoZara`. */
function andatura(fase: number, n: number, k: number): ReturnType<typeof piede> {
  const appoggio = lerp(CAMMINO.appoggio, CORSA.appoggio, k);
  const falcata = lerp(CAMMINO.lunga / CAMMINO.appoggio, CORSA.lunga / CORSA.appoggio, k);
  return piede(fase - lerp(CAMMINO.sfasi[n], CORSA.sfasi[n], k), appoggio, falcata * appoggio, lerp(CAMMINO.alta, CORSA.alta, k));
}

/** Quanto può restare indietro la punta (unità di Zara), e quanto si può storcere un osso (in parti della sua lunghezza). */
const TIRA = 70;
const PIEGA = 0.75;
/** La coda che resta indietro: poco all'attacco, tutta in punta, senza mai allungarsi, ribaltarsi o entrare in terra. */
function tirata(ossa: V[], tira: readonly (readonly number[])[], yaw: number, quanto: number): void {
  const n = ossa.length - 1;
  const via = ossa.map((_, i): number[] => {
    const [dx, dy] = tira[i] ?? [0, 0];
    const d = Math.hypot(dx, dy);
    const f = d > 1e-6 ? (quanto * (i / n) ** 1.5 * TIRA * Math.tanh(d / TIRA)) / d : 0;
    return [dx * f * Math.cos(yaw), dy * f, dx * f * Math.sin(yaw)];
  });
  const suoi = ossa.map((q, i) => (i ? meno(q, ossa[i - 1]) : [0, 0, 0]));
  for (let i = 1; i <= n; i++) {
    const l = Math.hypot(...suoi[i]) || 1;
    const storce = meno(via[i], via[i - 1]);
    // un osso si piega meno di quanto è lungo: se no la punta si ribalta da un disegno all'altro
    const d = Math.hypot(...storce) || 1;
    const v = piu(suoi[i], storce, (PIEGA * l * Math.tanh(d / (PIEGA * l))) / d);
    const q = piu(ossa[i - 1], v, l / (Math.hypot(...v) || 1));
    q[1] = Math.min(q[1], -13.5);
    ossa[i] = [...q, ossa[i][3]];
  }
}

export function scheletro(posa: PosaZara, t: number): Scheletro {
  const { inPiedi = 0, acquattata = 0, dorme = 0, sporge = 0, storta = 0, corsa = 0, leggero = 0, sulPosto = 0, passo = 0, ampiezza = 1, frena = 0 } = posa;
  const { gonfia: g = 0, schiaccia = 0, alza = 0, annoda = 0, giro = 0, tocca = 0, scorre = 0, posato = 0, collo = 0, coda = 0, resp = 0, yaw = 0.62 } = posa;
  // le posture, a pesi: quello che avanza è seduta
  const chieste = [clamp(inPiedi), clamp(acquattata), clamp(dorme), clamp(sporge), clamp(storta)];
  const tot = Math.max(1, chieste.reduce((s, k) => s + k, 0));
  const [kp, ka, kd, ko, kt] = chieste.map((k) => k / tot);
  const kb = 1 - kp - ka - kd - ko - kt; // seduta bene
  const ks = kb + kt; // seduta, comunque
  const M = (f: (p: Postura) => V) => mescola([[f(IN_PIEDI), kp], [f(ACQUATTATA), ka], [f(DORME), kd], [f(SPORGE), ko], [f(STORTA), kt], [f(SEDUTA), kb]]);
  const va = passo === 0 ? 0 : clamp(ampiezza) * clamp(kp + ka);
  const fase = passo / TAU;
  const kc = clamp(corsa);
  const kl = clamp(leggero) * (1 - kc);
  const kn = clamp(annoda) * ks;
  const kf = clamp(sulPosto) * kl;
  const kz = clamp(tocca) * (1 - kn);

  // ---- la schiena
  const T = IN_PIEDI.tronco.map((_, i) => M((p) => p.tronco[i]));
  // il cammino: dondola appena, due volte per ciclo; la corsa: si raccoglie e si distende
  const su = Math.cos(2 * TAU * (fase - 0.06)) * 3.2 * va * (1 - kc) * (1 - kl);
  const ondeggia = Math.sin(TAU * (fase - 0.1)) * lerp(4, 7, kl) * va * (1 - kc);
  // il passo leggero: bassa, e a ogni zampa il corpo arriva un attimo prima
  const prima = Math.sin(4 * TAU * (fase - 0.04)) * lerp(5, 9, kf) * va * kl;
  const tende = Math.cos(TAU * (fase - 0.4)) * va * kc; // 1 distesa, −1 raccolta
  const becca = Math.sin(TAU * (fase - 0.42)) * va * kc; // le spalle vanno giù quando toccano davanti
  T.forEach((q, i) => {
    const u = i / 6;
    q[0] += ondeggia * Math.cos(u * 4.2);
    q[1] += su + 14 * va * kl;
    q[2] += prima * lerp(0.6, 1, u);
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
  const cl = clamp(collo - 0.4 * va * kc - 0.22 * va * kl - 0.42 * kn, -1, 1); // chi corre allunga il collo in avanti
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
  const vicina = posa.occhio?.mano ?? (yaw > 0 ? -1 : 1);
  // dove sta l'involto slacciato: poco oltre le zampe davanti (o oltre il muso, se dorme)
  const daToccare = M((p) => (p === DORME ? [-58, -6, 176] : [0, -6, p.davanti[2] + 56]));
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
    if (kt > 0) piede0 = piu(piede0, STORTE[n], kt);
    // posata davvero (`piante`): tra cammino e corsa l'andatura è una sola, non due mescolate che strisciano
    const una = posa.piante && kc > 0 && kc < 1;
    const pc = piede(fase - CAMMINO.sfasi[n], CAMMINO.appoggio, CAMMINO.lunga, CAMMINO.alta);
    const pl = piedeLeggero(fase - LEGGERO.sfasi[n], LEGGERO);
    const w = { z: lerp(pc.z, pl.z, kl) * (1 - kf), y: lerp(pc.y, pl.y, kl), aria: lerp(pc.aria, pl.aria, kl) };
    const r = piede(fase - CORSA.sfasi[n], CORSA.appoggio, CORSA.lunga, CORSA.alta);
    const m = una ? andatura(fase, n, kc) : undefined;
    const dz = (m ? m.z + (davanti ? 16 : -4) * kc : lerp(w.z, r.z + (davanti ? 16 : -4), kc)) * va;
    const dy = (m ? m.y : lerp(w.y, r.y, kc)) * va;
    const aria = (m ? m.aria : lerp(w.aria, r.aria, kc)) * va;
    let F = piu(piede0, [0, dy, dz]);
    F = piu(F, davanti ? [d * 4 * frena, 0, 52 * frena] : [d * 5 * frena, 0, 44 * frena]);
    F[0] = lerp(F[0], F[0] * 0.8, va * (1 - kc));
    let giu = aria * (davanti ? 1.05 : 0.8); // le dita che ricadono
    const su = davanti && d === vicina ? clamp(alza, 0, 1.2) : 0;
    if (su > 0) {
      F = piu(F, [-d * 4 * su, -62 * su, 34 * su]);
      giu += 0.75 * su;
    }
    // annoda: quella lontana tiene ferma la corda, quella dal nostro lato le gira attorno
    if (davanti && kn > 0) {
      const lavora = d === vicina;
      const Q: V = lavora ? [d * (9 + 9 * Math.cos(giro)), -31 - 11 * Math.sin(giro), 88 + 5 * Math.cos(giro)] : [d * 9, -19, 82];
      F = F.map((v, j) => lerp(v, Q[j] + (j === 0 ? centro[0] * 0.5 : 0), kn));
      giu += (lavora ? 0.55 + 0.3 * Math.cos(giro) : 0.2) * kn;
    }
    // tocca: la zampa va avanti rasoterra e scorre, senza mai portare il peso
    if (davanti && d === vicina && kz > 0) {
      const lungo = 20 * clamp(scorre, -1, 1);
      const sopra = clamp(posato);
      const Q = [lerp(F[0] - d * 6, daToccare[0], sopra), lerp(F[1], -30, sopra), lerp(F[2] + 34, daToccare[2] - 26, sopra) + lungo];
      F = F.map((v, j) => lerp(v, Q[j], kz));
      F[1] -= lerp(6, 16, sopra) * Math.sin(Math.PI * kz);
    }
    // dove la vuole il terreno
    const via = posa.piante?.[`${davanti ? "a" : "d"}${d > 0 ? "s" : "d"}`];
    if (via) F = piu(F, [...via]);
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
        poggia: aria < 0.02 && su < 0.02 && kn < 0.02 && (d !== vicina || kz < 0.02),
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
  const alta = clamp(coda, 0, 1.25) * (1 - kd); // nel sonno la coda chiude il cerchio, e lì resta
  const salto = meno(G, M((p) => p.tronco[0]));
  const libera = Math.max(kn, kz); // chi lavora con le zampe toglie la coda di mezzo
  const avvolta = kb * (1 - libera);
  const sei = (C: V[]) => (C.length === 7 ? C.slice(1) : C);
  const C = CODA_ALTA.map((q, i) => {
    let r = mescola([
      [IN_PIEDI.coda[i].map((v, j) => lerp(v, CODA_CORSA[i][j], va * kc)), kp],
      [ACQUATTATA.coda[i], ka],
      [DORME.coda[i], kd],
      [SPORGE.coda[i], ko],
      [STORTA.coda[i], kt + kb * libera],
      [sei(SEDUTA.coda)[i], avvolta],
    ]);
    // la groppa la porta con sé: tutta all'attacco, meno verso la punta
    r = r.map((v, j) => v + salto[j] * lerp(1, 0.45, i / 5));
    r = r.map((v, j) => lerp(v, G[j] + q[j], alta));
    const punta = i / 5;
    const onda = Math.sin(t * 1.5 - i * 0.75) * punta;
    const battuta = Math.sin(TAU * fase * (kc > 0.5 ? 1 : 2) - i * 0.9) * punta * va;
    const kq = 1 - ks - kd + alta * (ks + kd); // avvolta sta quasi ferma: si muove solo la punta
    r[0] += onda * lerp(0, 15, clamp(kq));
    r[1] += onda * 4 * clamp(kq) + battuta * lerp(5, 15, kc);
    if (i === 5) r[1] -= Math.max(0, Math.sin(t * 1.1)) * 7 * (1 - clamp(kq)) * (1 - kd);
    r[1] = Math.min(r[1], -13.5);
    return r;
  });
  const seduta0 = mescola([[G.slice(0, 3), 1 - avvolta * (1 - alta)], [SEDUTA.coda[0], avvolta * (1 - alta)]]);
  const r = (u: number) => lerp(15.5, 12.5, u) * (1 + g * 0.4);
  const codaOssa = [[...seduta0, 16], ...C.map((q, i) => [...q, r(i / 5)])];
  if (posa.tira) tirata(codaOssa, posa.tira, yaw, 1 - (ks + kd) * (1 - alta));

  return { tronco: T, zampe, coda: codaOssa, nuca: T[6], daToccare, cenno: Math.cos(2 * TAU * (fase - 0.2)) * 0.05 * va * (1 - kc) + Math.sin(TAU * (fase - 0.5)) * 0.1 * va * kc };
}
