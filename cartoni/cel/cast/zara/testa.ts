// cartoni/cel/cast/zara/testa.ts — la testa di Zara: il segno a Y, le strisce diverse sui due lati,
// gli occhi, gli ocelli dietro le orecchie. Gira a qualunque angolo, anche di spalle.

import type { Occhio, Penna } from "../../motore/contratti";
import { Forma, type Pezzo, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, lerp, palla, type Terna, terna } from "../../motore/numeri";
import { affiora, cambio, daOcchio, passa, velo, vistoDa } from "../../motore/passaggio";
import type { Colori } from "./colori";
import { type Striscia, Toppa, ciuffo, dritto, pezzoNascente } from "./pelle";
import type { PosaZara } from "./posa";

/** La grandezza della testa rispetto al corpo. */
const TESTA = 0.76;
const G = Math.PI / 180;

/** Il cranio: le sfere, e la loro pelle indicata per longitudine e latitudine (gradi; 0,0 = il naso, + a destra di chi guarda, + in su). */
const CRANIO: readonly P[] = [
  [-15, -12, -12, 92],
  [15, -12, -12, 92],
  [-43, 22, 8, 60],
  [43, 22, 8, 60],
  [0, 38, 4, 55],
];
const MUSO: readonly P[] = [
  [0, 33, 62, 50],
  [-13, 41, 94, 30],
  [13, 41, 94, 30],
];
const verso = (lon: number, lat: number) => {
  const a = lon * G;
  const b = lat * G;
  return [Math.sin(a) * Math.cos(b), -Math.sin(b), Math.cos(a) * Math.cos(b)];
};
/** Dove il raggio dal centro della testa esce dalla pelle. */
function pelle(lon: number, lat: number): number[] {
  const d = verso(lon, lat);
  let m = 0;
  for (const [x, y, z, r] of [...CRANIO, ...MUSO]) {
    const b = x * d[0] + y * d[1] + z * d[2];
    const q = b * b - (x * x + y * y + z * z - r * r);
    if (q > 0) m = Math.max(m, b + Math.sqrt(q));
  }
  return d.map((v) => v * m * 1.005);
}

/** [longitudine, latitudine] dei punti, larghezza. A destra e a sinistra non sono mai le stesse. */
const SEGNO: readonly Striscia[] = [
  // il segno a Y: il gambo, il ramo sinistro, il ramo destro un filo più lungo
  [[[0.5, 21], [0, 32], [0, 45]], 10.5, [0.05, 0.8]],
  [[[0, 41], [-7, 50], [-17, 60]], 9.5, [0.8, 0]],
  [[[0, 41], [8, 51], [20, 63], [25, 69]], 10, [0.8, 0]],
];
const RIGHE: readonly Striscia[] = [
  // fronte, a sinistra di chi guarda
  [[[-27, 43], [-36, 50], [-50, 53]], 8.5],
  [[[-31, 58], [-50, 64], [-78, 60]], 10],
  // fronte, a destra: più strette e spostate
  [[[31, 45], [41, 48]], 7],
  [[[36, 57], [54, 57], [70, 50]], 9],
  [[[40, 70], [70, 70], [96, 62]], 8],
  // guancia sinistra: due lunghe e una corta
  [[[-62, 28], [-73, 12], [-75, -8], [-66, -24]], 10],
  [[[-86, 34], [-97, 10], [-95, -14], [-84, -30]], 11],
  [[[-52, -2], [-57, -12], [-54, -21]], 7],
  // guancia destra: tre, più in basso, una spezzata
  [[[58, 20], [68, 6], [68, -12], [58, -25]], 9],
  [[[80, 38], [88, 24], [90, 14]], 10],
  [[[90, 2], [88, -12], [79, -28]], 10],
  [[[49, -7], [53, -17]], 6],
  // dietro: fasce che scendono sulla nuca
  [[[-120, 46], [-150, 52], [172, 50], [150, 40]].map(([a, b]) => [a > 100 ? a - 360 : a, b]), 13],
  [[[-116, 14], [-146, 22], [-178, 20]], 12],
  [[[128, 22], [150, 12], [172, 4]], 12],
  [[[-128, -14], [-158, -8], [-186, -14]], 11],
  [[[-206, -4], [-226, -10], [-240, -4]], 10],
  [[[-112, 32], [-128, 34], [-140, 30]], 9],
  [[[-214, -32], [-190, -36], [-172, -32]], 10],
  [[[116, 66], [118, 44], [122, 34]], 9],
];

function righe(H: Terna, S: readonly Striscia[]): Toppa {
  const toppa = new Toppa();
  for (const [punti, larga, capi = [0.12, 0]] of S) {
    const C = curva(punti, 6);
    const n = C.length - 1;
    let prima: { l: number[]; r: number[]; v: number } | null = null;
    C.forEach(([lon, lat], i) => {
      const p = pelle(lon, lat);
      const a = pelle(...(C[Math.max(0, i - 1)] as [number, number]));
      const b = pelle(...(C[Math.min(n, i + 1)] as [number, number]));
      const d = verso(lon, lat);
      const t = [0, 1, 2].map((j) => b[j] - a[j]);
      const f = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]];
      const l = Math.hypot(...f) || 1;
      const u = lerp(capi[0] * 0.5, 1 - capi[1] * 0.5, i / n);
      const h = (larga / 2) * Math.pow(Math.sin(Math.PI * clamp(u, 0.001, 0.999)), 0.62);
      const q = (k: number) => H.pro([0, 1, 2].map((j) => p[j] + (f[j] / l) * h * k));
      const ora = { l: q(1), r: q(-1), v: H.gira(d)[2] };
      if (prima && prima.v + ora.v > 0) toppa.quadro([prima.l, ora.l, ora.r, prima.r]);
      prima = ora;
    });
  }
  return toppa;
}

/** Fin dove arriva la crema del muso e delle guance: [longitudine, latitudine] del bordo di sopra. */
const BORDO: readonly P[] = [
  [0, -13],
  [12, -14],
  [30, -22],
  [44, -25],
  [58, -17],
  [74, -7],
  [90, -5],
  [102, -17],
];
function chiaro(H: Terna): Toppa {
  const toppa = new Toppa();
  const su = curva(BORDO, 4);
  for (const d of [-1, 1]) {
    const R = su.map(([lon, lat]) =>
      Array.from({ length: 9 }, (_, j) => {
        // verso la nuca la crema si stringe: di spalle non si vede
        const la = lerp(lat, lerp(-89, -30, clamp((lon - 66) / 36)), Math.pow(j / 8, 0.8));
        return { q: H.pro(pelle(lon * d, la)), v: H.gira(verso(lon * d, la))[2] };
      }),
    );
    for (let i = 0; i + 1 < R.length; i++)
      for (let j = 0; j < 8; j++) {
        const Q = [R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1]];
        if (Q.reduce((k, q) => k + q.v, 0) > -0.1) toppa.quadro(Q.map((q) => q.q));
      }
  }
  return toppa;
}

export interface Capo {
  /** il centro della testa: [x, y, z, scala] a schermo */
  H: Terna;
  /** il suo cerchio, per l'ombra che fa sul collo */
  cerchio: number[];
}
/** La testa vista dalla camera del set: si inclina attorno a dove guarda, e si vede da sopra o da sotto per davvero. */
function nelSet(occhio: Occhio, { x, y, s, nuca, yaw }: PostoTesta, o: { yaw: number; pitch: number; roll: number }): Capo {
  const inclina = terna([0, 0, 0], { pitch: o.pitch, roll: o.roll }).gira;
  const volta = terna([0, 0, 0], { yaw: o.yaw }).gira;
  const R = (p: P) => volta(inclina(p));
  const n = terna([0, 0, 0], { yaw }).gira(nuca);
  const c = R([0, -58, 24]).map((v, j) => n[j] + v * TESTA);
  const D = daOcchio(occhio, c);
  const pro = (p: P) => {
    const q = R(p).map((v, j) => c[j] + v * TESTA);
    const [a, b, k] = vistoDa(occhio, q);
    return [x + a * s, y + b * s, q[2] * s, k * s * TESTA];
  };
  const m = pro([0, 0, 0]);
  return { H: { pro, gira: (p) => D.gira(R(p)), s: m[3] }, cerchio: [m[0], m[1], 96 * m[3]] };
}
/** Dove poggia Zara nel quadro, la sua nuca (nelle sue misure) e quanto è girato il corpo. */
interface PostoTesta {
  x: number;
  y: number;
  s: number;
  nuca: P;
  yaw: number;
}
/** Aggancia la testa alla nuca: gira attorno all'attacco, quindi non se ne stacca mai. */
export function capo(nuca: P, posa: PosaZara, cenno: number, set?: PostoTesta): Capo {
  const { dorme = 0, yaw = 0.62 } = posa;
  const { testaYaw = yaw * 0.85, testaPitch = 0, testaRoll = 0 } = posa;
  const o = {
    yaw: testaYaw,
    pitch: testaPitch + cenno + dorme * 0.3,
    roll: testaRoll + dorme * 0.13,
    s: nuca[3] * TESTA,
  };
  if (set && posa.occhio) return nelSet(posa.occhio, set, o);
  // dalla nuca al centro del cranio, nel verso in cui guarda la testa
  const v = terna([0, 0, 0], o).gira([0, lerp(-58, -34, dorme), 24]);
  const c = [nuca[0] + v[0] * o.s, nuca[1] + v[1] * o.s, nuca[2] + v[2] * o.s];
  return { H: terna(c, o), cerchio: [c[0], c[1], 96 * o.s] };
}

export function testa(pn: Penna, { H }: Capo, posa: PosaZara, K: Colori, t: number): void {
  const { c, w: ow } = pn;
  const {
    gx = 0,
    gy = 0,
    bocca = 0,
    sorriso = 0.2,
    orecchie = [0, 0],
    gonfia = 0,
    rabbia = 0,
    pup = 0.42,
    felice = 0,
    sorpresa = 0,
    dorme = 0,
    bagnato = 0,
    ciglio = [0, 0],
    strizza = 0,
    naso: fremito = 0,
  } = posa;
  const su = (d: number) => (d < 0 ? ciglio[0] : ciglio[1]);
  const chiuso = Math.max(posa.chiuso ?? 0, dorme > 0.6 ? 1 : 0);
  const g = gonfia * (1 - bagnato * 0.5);
  const s = H.s;
  const pro = (p: P) => H.pro(p);
  const z = (n: P) => H.gira(n)[2];
  const h = (q: P) => palla(H, q, q[3]);
  const riempi = (P: readonly P[], col: string) => {
    c.fillStyle = col;
    c.beginPath();
    curva(P.map(pro), 7, true).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.fill();
  };
  const guarda = z([0, 0, 1]); // 1 di fronte, 0 di profilo, −1 di spalle

  // ---- le orecchie: una conchiglia, dentro chiara e dietro scura con l'ocello bianco
  const orecchio = (pn: Penna, d: number, giu: number, nasce: boolean) => {
    const gi = clamp(giu, -0.3, 1.2);
    const ap = d * (0.44 + gi * 0.8);
    const gira = 0.5 + gi * 0.4; // quanto la conca guarda di fianco
    const nd = [d * Math.sin(gira), -0.1, Math.cos(gira)];
    const A = (u: number, v: number, q: number) => {
      const lx = Math.cos(ap) * u + Math.sin(ap) * v;
      const ly = Math.sin(ap) * u - Math.cos(ap) * v;
      return [d * 65 + lx * Math.cos(gira) + nd[0] * q, -66 + gi * 22 + ly, -8 - gi * 14 - lx * d * Math.sin(gira) + nd[2] * q];
    };
    const giro = (k: number, q: number, su = 0) =>
      [
        [-33, -22],
        [-37, 18],
        [-25, 46],
        [0, 56],
        [25, 46],
        [37, 18],
        [33, -22],
      ].map(([u, v]) => A(u * k, (v - 12) * k + 12 + su, q));
    const lin = (P: number[][], n = 6) => dritto(curva(P.map(pro), n, true));
    const dentro = z(nd) > 0;
    const F = new Forma().poli(lin(giro(1, 0)));
    // lo spessore della conca, da dietro
    F.poli(lin(giro(0.8, -13, -4)));
    // di taglio le due conchiglie diventano due fili: questo spicchio le tiene unite
    F.poli(dritto([A(0, -18, 0), A(0, 52, 0), A(0, 39, -13), A(0, -14, -13)].map(pro)));
    const area = (c: CanvasRenderingContext2D, P: number[][], col: string) => {
      c.fillStyle = col;
      c.beginPath();
      lin(P).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
      c.fill();
    };
    const o: Pezzo = {
      base: K.striscia,
      w: ow,
      ink: K.ink,
      luce: [6 * s, -6 * s],
      forza: dentro ? 0.8 : 0.4,
      deco: (c) => {
        if (dentro) {
          area(c, giro(0.87, 1), K.manto);
          area(c, giro(0.68, 3, -1), K.dentro);
          area(c, giro(0.42, 4, -10), "rgba(92,48,34,.45)");
          // i peli chiari che chiudono la conca
          for (let i = 0; i < 5; i++) {
            const u = -d * (30 - i * 7);
            const P = [A(u, -20, 5), A(u + d * 5, 4 + i * 2, 7), A(u + d * (15 - i * 2), 25 - i * 4, 5)].map(pro);
            tratto(c, P, 9 * s, K.crema, [1, 0]);
          }
        } else {
          if (!nasce) area(c, giro(0.78, -14, -26), K.manto);
          // l'ocello: bianco netto, il segno delle tigri viste da dietro
          area(
            c,
            [0, 1, 2, 3, 4, 5, 6, 7].map((i) => A(Math.cos((i / 8) * TAU) * 14, 24 + Math.sin((i / 8) * TAU) * 12, -15)),
            K.bianco,
          );
        }
      },
    };
    // l'orecchio dal nostro lato nasce dalla testa: alla base non c'è cucitura
    if (nasce) pezzoNascente(pn, F, o, pro(A(0, -32, -6)), pro(A(0, -6, -6)));
    else pezzo(pn, F, o);
  };
  const testaYaw = Math.atan2(H.gira([0, 0, 1])[0], guarda);
  const lon = Math.sin(testaYaw) < 0 ? -1 : 1;
  // quello lontano sta dietro la testa; quello vicino le passa davanti quando si gira di lato
  const vicino = (d: number) => passa(cambio(z([d * 0.9, -0.3, -0.45]), 0.23, 0.33, 0.28, posa.occhio));
  const orecchi = (sopra: boolean) => {
    for (const d of [lon, -lon]) {
      const q = vicino(d);
      if (sopra) velo(pn, q.sopra, (pn) => orecchio(pn, d, orecchie[d < 0 ? 0 : 1], true));
      else if (q.dietro) orecchio(pn, d, orecchie[d < 0 ? 0 : 1], false);
    }
  };
  orecchi(false);
  // passato il profilo il naso sta di là dal muso
  const musoDavanti = passa(cambio(guarda, -0.22, 0.02, -0.05, posa.occhio));

  // ---- la sagoma: cranio, muso, mandibola, pelo
  const F = new Forma();
  if (bocca > 0.05) F.gusci([h([0, 58 + bocca * 20, 72, 24]), h([0, 42, 44, 46])]);
  F.gusci(CRANIO.map(h)).gusci(MUSO.map(h));
  const pelo = 1 - bagnato * 0.75;
  for (const d of [-1, 1])
    for (const [x, y, zz, l, an] of [
      [95, 12, -10, 15, 0.3],
      [93, 34, -6, 20, 0.5],
      [82, 56, 0, 19, 0.72],
      // dietro la guancia
      [84, 30, -40, 15, 0.5],
      [62, 58, -42, 15, 0.8],
    ]) {
      const L = (l * pelo + 5) * (1 + g * 1.05);
      F.poli(ciuffo(pro, [d * x, y, zz], [d * Math.cos(an - 0.35), Math.sin(an - 0.35), -0.15], [-d * Math.sin(an) * 0.35, Math.cos(an - 0.5) * 0.9, -0.1], 16, L));
    }
  for (const [x, zz, l, k] of [
    [-11, 26, 11, -0.55],
    [2, 22, 17, 0.35],
    [13, 26, 10, 0.75],
  ])
    F.poli(ciuffo(pro, [x, -98, zz], [0, -1, 0.1], [k, -0.1, -0.7], 8, (l * pelo + 3) * (1 + g * 0.8)));

  pezzo(pn, F, {
    base: K.manto,
    w: ow,
    ink: K.ink,
    luce: [13 * s, -13 * s],
    ombra: "rgb(202,160,156)",
    deco: (c) => {
      // le parti chiare: guance, muso, sopraccigli
      chiaro(H).colora(c, K.crema);
      if (guarda > -0.1) {
        for (const d of [-1, 1])
          if (z([d * 0.5, -0.3, 0.8]) > 0.05)
            riempi(
              [
                [d * 24, -34 - 11 * su(d), 88],
                [d * 38, -50 - 16 * su(d), 80],
                [d * 60, -46 - 16 * su(d), 68],
                [d * 72, -26 - 7 * su(d), 60],
                [d * 48, -32 - 7 * su(d), 80],
              ],
              K.crema,
            );
      }
      righe(H, RIGHE).colora(c, K.striscia, 0.6);
      righe(H, SEGNO).colora(c, K.striscia, 0.6);
      if (guarda > 0) {
        // i lati della canna del naso, e il rossore appena accennato
        for (const d of [-1, 1]) {
          const f = affiora(z([d * 0.7, 0, 0.7]), 0.05, 0.35) * affiora(guarda, 0, 0.2);
          if (f <= 0) continue;
          tratto(c, [[d * 15, -12, 96], [d * 16, 6, 105], [d * 19, 22, 109]].map(pro), ow * 0.8 * f, "rgba(110,62,34,.4)");
          const q = pro([d * 62, 30, 68]);
          const r = 25 * s;
          const R = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
          R.addColorStop(0, `rgba(206,96,66,${0.26 * f})`);
          R.addColorStop(1, "rgba(206,96,66,0)");
          c.fillStyle = R;
          c.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r);
          // i puntini dei baffi
          for (const [x, y] of d < 0 ? [[27, 40], [37, 45], [29, 50]] : [[28, 42], [36, 41], [33, 51]]) {
            const p = pro([d * x, y, 108 - x * 0.34]);
            c.fillStyle = `rgba(60,38,26,${0.55 * f})`;
            c.beginPath();
            c.arc(p[0], p[1], 1.7 * s, 0, TAU);
            c.fill();
          }
        }
      }
    },
  });
  orecchi(true);

  // ---- la bocca, il naso
  const boccaENaso = (pn: Penna) => {
    const { c } = pn;
    const avanti = ([x, y, z]: P) => pro([x, y, z + 8]);
    const ya = 57;
    const sm = sorriso;
    // di profilo la metà di là non si vede
    const lato = (d: number) => affiora(z([d * 0.84, 0, 0.54]), -0.12, 0.2);
    if (bocca > 0.05) {
      const mo = bocca * 31;
      const su = curva([[-27, ya + 3, 98], [-12, ya + 6, 109], [0, ya - 1, 114], [12, ya + 6, 109], [27, ya + 3, 98]].map(avanti));
      const giu = curva([[25, ya + 8, 96], [13, ya + 7 + mo, 100], [-13, ya + 7 + mo, 100], [-25, ya + 8, 96]].map(avanti));
      const f = new Path2D();
      su.concat(giu).forEach((q, i) => (i ? f.lineTo(q[0], q[1]) : f.moveTo(q[0], q[1])));
      f.closePath();
      c.save();
      c.fillStyle = "#6a2f2c";
      c.fill(f);
      c.clip(f);
      const l = avanti([0, ya + 14 + mo, 94]);
      c.fillStyle = "#d9857a";
      c.beginPath();
      c.ellipse(l[0], l[1], 20 * s, 13 * s, 0, 0, TAU);
      c.fill();
      // i canini da latte
      if (bocca > 0.3)
        for (const d of [-1, 1]) {
          c.fillStyle = K.bianco;
          c.beginPath();
          [[d * 13, ya + 3, 109], [d * 20, ya + 3, 104], [d * 16.5, ya + 14, 106]].map(avanti).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
          c.fill();
        }
      c.restore();
      c.strokeStyle = K.ink;
      c.lineWidth = ow * 0.8;
      c.stroke(f);
    }
    for (const d of [-1, 1]) if (lato(d) > 0) tratto(c, [[0, ya - 3, 114], [d * 11, ya + 6, 111], [d * 24, ya + 6, 102], [d * 38, ya - 5 - sm * 14, 88]].map(avanti), ow * 1.6 * lato(d), K.ink, [0.9, 0.1]);
    tratto(c, [[0, 38, 118], [0, 46, 117], [0, ya - 2, 114]].map(avanti), ow * 1.2, K.ink, [0.6, 0.6]);
    const naso = ([x, y, zz, r]: P) => palla(H, [x * (1 + 0.14 * fremito), y - 3.5 * fremito, zz + 8], r);
    pezzo(pn, new Forma().gusci([[-9.5, 26, 107, 6.5], [9.5, 26, 107, 6.5], [0, 23, 110, 6], [0, 36, 111, 5]].map(naso)), { base: K.naso, w: ow * 0.8, ink: K.ink, luce: [2 * s, -4 * s] });
    const lu = avanti([4, 25 - 3.5 * fremito, 120]);
    c.fillStyle = "rgba(255,240,230,.7)";
    c.beginPath();
    c.ellipse(lu[0], lu[1], 4.2 * s, 2.2 * s, 0, 0, TAU);
    c.fill();
  };
  velo(pn, musoDavanti.sopra, boccaENaso);

  // ---- gli occhi: grandi, il taglio allungato che sale verso fuori
  for (const d of [lon, -lon]) {
    const T = 0.5;
    const k = 1 + sorpresa * 0.1;
    const alto = 1 + sorpresa * 0.14 + 0.1 * Math.max(0, su(d));
    // di scorcio l'occhio gira via con la pelle
    velo(pn, cambio(z([d * Math.sin(T), 0, Math.cos(T)]), 0.08, 0.34, -2, posa.occhio), (pn) => occhio(pn, H, [d * 43, -4, 76], [Math.cos(T) * 27 * k, -d * 3.5, -d * Math.sin(T) * 27 * k], [d * 2, 25.5 * alto, 5], {
      // un sopracciglio che scende si porta dietro la palpebra
      chiuso: Math.max(chiuso, Math.min(0.6, chiuso - su(d) * 0.4)),
      gx,
      gy,
      iride: "#a9cf80",
      iride2: "#527a3d",
      pelle: K.manto,
      ink: "#241711",
      w: ow * 1.05,
      pup,
      rabbia,
      felice,
      sotto: Math.max(felice * 0.4 + rabbia * 0.5, strizza),
      ciglia: 1,
      irr: 0.88,
    }));
  }
  // ---- i baffi
  for (const d of [-1, 1]) {
    const f = affiora(z([d * 0.6, 0, 0.8]), -0.08, 0.2);
    if (f <= 0) continue;
    for (const [y, e, k] of [
      [42, 32, 0],
      [48, 52, 1],
      [54, 72, 2],
    ])
      tratto(c, [[d * 34, y, 96], [d * 74, (y + e) / 2 - 3, 90], [d * 118, e + Math.sin(t * 2 + k) * 2 + bagnato * 16, 68]].map(pro), ow * 0.55 * f, "rgba(255,250,240,.9)", [0.9, 0]);
  }
}
