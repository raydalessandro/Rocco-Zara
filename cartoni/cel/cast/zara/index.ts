// cartoni/cel/cast/zara/index.ts — Zara: una schiena sola dalla groppa alla nuca, zampe che ne nascono.
//
// Comanda la scheda (saga/bible/zara.md, «Morfologia di reference»): asciutta, zampe lunghe,
// strisce fitte su spalle e coda e rade sui fianchi, mai speculari; il segno a Y in fronte; gli
// ocelli dietro le orecchie; la coda avvolta da seduta. Fanno eccezione gli occhi grandi
// (docs/STILE_CARTONI.md).
//
//   posa.ts        che cosa le si può chiedere        scheletro.ts   dalla posa alle ossa (puro)
//   pelle.ts       tubi, strisce, ciuffi, attacchi    testa.ts       la testa      colori.ts   le ancore

import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, type Pezzo, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, lerp } from "../../motore/numeri";
import { affiora, cambio, daOcchio, velo } from "../../motore/passaggio";
import { colori } from "./colori";
import { type Striscia, Tubo, type Vista, ciuffo, dritto, pezzoNascente, sfera, strisce, vista, zona } from "../../attrezzi/corpo/pelle";
import type { PosaZara } from "./posa";
import { type Zampa, scheletro } from "./scheletro";
import { capo, testa } from "./testa";

/** Le strisce della schiena [u, a]: u da 0 (groppa) a 1 (nuca), a attorno (− la sua destra). Fitte sulle spalle, rade sui fianchi. Dove nascono le zampe finiscono sul fianco, non sotto. */
const SCHIENA: readonly Striscia[] = [
  // la sua destra
  [[[0.03, -0.1], [0.06, -0.9], [0.04, -1.5]], 9],
  [[[0.13, 0.12], [0.17, -0.8], [0.15, -1.45]], 10],
  [[[0.3, -0.05], [0.33, -0.75], [0.31, -1.35], [0.33, -1.85]], 10],
  [[[0.46, 0.1], [0.475, -0.7], [0.45, -1.2]], 8],
  [[[0.565, -0.15], [0.585, -0.9], [0.57, -1.6]], 10],
  [[[0.655, 0.05], [0.665, -0.8], [0.645, -1.4]], 8],
  [[[0.735, -0.2], [0.735, -1], [0.71, -1.8]], 10],
  [[[0.82, 0], [0.815, -1], [0.785, -1.9], [0.765, -2.2]], 10],
  [[[0.9, -0.1], [0.89, -1.1], [0.86, -1.95], [0.845, -2.25]], 10],
  [[[0.965, -0.3], [0.955, -1.2], [0.935, -1.75]], 8],
  // la sua sinistra
  [[[0, 0.3], [0.02, 1], [0, 1.5]], 9],
  [[[0.09, 0.2], [0.115, 0.9], [0.1, 1.55]], 10],
  [[[0.21, 0.25], [0.235, 0.9], [0.22, 1.4]], 9],
  [[[0.385, 0.1], [0.41, 0.9], [0.39, 1.6], [0.41, 2]], 10],
  [[[0.53, 0.2], [0.54, 0.9], [0.52, 1.5]], 9],
  [[[0.61, 0.1], [0.625, 0.95], [0.605, 1.7]], 10],
  [[[0.695, 0.25], [0.7, 1], [0.68, 1.5]], 8],
  [[[0.775, 0.05], [0.77, 1], [0.745, 1.9], [0.725, 2.2]], 10],
  [[[0.86, 0.2], [0.85, 1.1], [0.825, 1.9]], 10],
  [[[0.935, 0.1], [0.925, 1.1], [0.9, 2], [0.885, 2.3]], 9],
];
/** Le zampe: a = 0 davanti, ±π/2 di fuori (il lato lo mette chi disegna). Una lista per zampa: tutte diverse. */
const ZAMPE: Record<string, readonly Striscia[]> = {
  "davanti-1": [
    [[[0.4, 0.1], [0.42, 1], [0.4, 1.9]], 8],
    [[[0.52, -0.3], [0.545, 0.7], [0.53, 1.7]], 8],
    [[[0.67, 0.3], [0.685, 1.2], [0.67, 2.2]], 7],
  ],
  davanti1: [
    [[[0.36, 0.5], [0.38, 1.2], [0.37, 2.1]], 8],
    [[[0.47, 0], [0.49, 1], [0.475, 1.7]], 7],
    [[[0.6, -0.2], [0.62, 0.8], [0.6, 2]], 8],
    [[[0.74, 0.4], [0.75, 1.2]], 6],
  ],
  "dietro-1": [
    [[[0.19, 0.35], [0.235, 1.3], [0.21, 2.3]], 10],
    [[[0.34, 0.5], [0.37, 1.3], [0.35, 2.4]], 9],
    [[[0.51, 0.8], [0.53, 1.6], [0.52, 2.3]], 7],
    [[[0.7, 1], [0.71, 2], [0.7, 2.8]], 6],
  ],
  dietro1: [
    [[[0.16, 0.4], [0.195, 1.2], [0.18, 2]], 9],
    [[[0.27, 0.3], [0.3, 1.1], [0.29, 2.4]], 10],
    [[[0.44, 0.7], [0.46, 1.5], [0.45, 2.4]], 8],
    [[[0.62, 0.9], [0.63, 1.8]], 6],
  ],
};
/** Quanto sale la crema della pancia: angolo da cui comincia, lungo la schiena. */
const PANCIA: readonly P[] = [
  [0.1, 3.0],
  [0.24, 2.55],
  [0.45, 2.4],
  [0.62, 2.3],
  [0.74, 2.05],
  [0.86, 1.95],
  [1, 1.75],
];
const pancia = (u: number) => {
  const i = Math.max(0, PANCIA.findIndex((q, k) => u <= PANCIA[Math.min(k + 1, PANCIA.length - 1)][0]));
  const [a, b] = [PANCIA[i], PANCIA[Math.min(i + 1, PANCIA.length - 1)]];
  return b[0] === a[0] ? a[1] : lerp(a[1], b[1], clamp((u - a[0]) / (b[0] - a[0])));
};

function zara(pn: Penna, { x, y, s, t }: Posto, posa: PosaZara): void {
  const { c, w: ow } = pn;
  const { yaw = 0.62, bagnato = 0, involto = 1, posato = 0, passo = 0, corsa = 0, ampiezza = 1 } = posa;
  const gonfia = (posa.gonfia ?? 0) * (1 - bagnato * 0.5);
  const K = colori(bagnato);
  const O = scheletro(posa, t);
  const { occhio } = posa;
  const V: Vista = vista(x, y, s, yaw, occhio);
  const yawVisto = yaw + daOcchio(occhio).yaw;
  const cosY = Math.cos(yawVisto);
  const sinY = Math.sin(yawVisto);
  const CORPO = new Tubo(O.tronco, [0, -0.7, -0.7]);
  const nuca = V.pro(O.nuca);
  const T = capo(nuca, posa, O.cenno, occhio && { x, y, s, nuca: O.nuca, yaw });
  const dorme = posa.dorme ?? 0;
  const siede = 1 - clamp((posa.inPiedi ?? 0) + (posa.acquattata ?? 0) + (posa.sporge ?? 0));
  const base: Pezzo = { base: K.manto, w: ow, ink: K.ink };

  // ------------------------------------------------------------------ la coda
  // col pelo ritto si ingrossa tutta, liscia: a scovolo, più piena nel mezzo
  const piena = (i: number) => 1 + 0.3 * gonfia * Math.sin((Math.PI * i) / (O.coda.length - 1));
  const CODA = new Tubo(O.coda.map(([x, y, z, r], i) => [x, y, z, r * piena(i)]), [0, -1, 1], 7);
  const nC = CODA.C.length - 1;
  const coda = (pn: Penna, da: number, a: number, nasce: boolean) => {
    if (a - da < 2) return;
    const F = new Forma().catena(CODA.C.slice(da, a + 1).map((q) => sfera(V, q)));
    // pochi ciuffi, sparsi e mai in fila: uno per striscia farebbe sembrare la coda fatta di anelli
    if (gonfia > 0.05)
      for (const [u, an, l] of [[0.33, 1.5, 11], [0.44, 4.6, 14], [0.63, 1.7, 14], [0.77, 4.8, 11]])
        if (u * nC >= da && u * nC <= a) F.poli(ciuffo(V.pro, CODA.pelle(u, an, 0.85), CODA.fuori(u, an), CODA.lungo(u), 10, l * gonfia));
    const o: Pezzo = {
      ...base,
      luce: [4.5 * s, -5.5 * s],
      deco: (c) => {
        zona(V, CODA, 0.05, 0.8, () => 2.5, () => 3.78, 24, 6).colora(c, K.crema);
        const anelli: Striscia[] = [];
        // fitti, e mai alla stessa distanza
        for (const [u, l] of [[0.1, 7], [0.195, 8], [0.29, 7], [0.375, 9], [0.47, 8], [0.555, 9], [0.645, 9], [0.725, 9]]) {
          // raggomitolata, dove la coda affiora ci sono già le strisce della coscia: i suoi anelli cominciano dopo
          if (nasce && dorme > 0.5 && u * nC < da + 6) continue;
          for (const k of [-1, 1]) anelli.push([[[u, 0], [u + 0.012 * k, k * 1.3], [u, k * 2.9]], l, [1, 0.25]]);
        }
        // la punta scura comincia a ciuffi, lunghi e corti: con l'orlo dritto, avvolta davanti alle zampe pareva un oggetto
        for (const [a, u] of [[0, 0.79], [0.75, 0.825], [1.5, 0.78], [2.3, 0.83], [3.1, 0.8], [3.9, 0.825], [4.7, 0.785], [5.5, 0.83]])
          anelli.push([[[0.885, a], [lerp(0.885, u, 0.5), a + 0.05], [u, a + 0.16]], 11, [1, 0.05]]);
        strisce(V, CODA, anelli).colora(c, K.striscia);
        zona(V, CODA, 0.87, 1, () => 0, () => TAU, 8, 14).colora(c, K.striscia, 2);
        const p = sfera(V, CODA.C[nC]);
        c.fillStyle = K.striscia;
        c.beginPath();
        c.arc(p[0], p[1], p[2] * 1.4, 0, TAU);
        if (a === nC) c.fill();
      },
    };
    if (!nasce) return pezzo(pn, F, o);
    const p = V.pro(CODA.C[da]);
    const q = V.pro(CODA.C[Math.min(a, da + (da ? 5 : 13))]);
    pezzoNascente(pn, F, o, p, q);
  };
  // il pezzo di coda che passa davanti a noi si ridisegna sopra
  const davantiCoda: [da: number, a: number, forza: number][] = [];
  {
    const soglia = lerp(60 * cambio(cosY, -0.4, 0, -0.2, occhio), 26, siede) * s;
    let da = -1;
    let alto = 0;
    CODA.C.forEach((q, i) => {
      const z = V.pro(q)[2] - soglia;
      const vicino = z > 0;
      if (vicino && da < 0) da = i;
      if (vicino) alto = Math.max(alto, z);
      if ((!vicino || i === nC) && da >= 0) {
        davantiCoda.push([Math.max(0, da - 2), i, occhio ? affiora(alto, 0, 22 * s) : 1]);
        da = -1;
        alto = 0;
      }
    });
  }

  // ------------------------------------------------------------------ le zampe
  const piede = (F: Forma, z: Zampa) => {
    const p = z.giunti[3];
    F.gusci([sfera(V, p), sfera(V, z.punta)]);
  };
  const zampa = (pn: Penna, z: Zampa, modo: "dietro" | "nasce" | "lontana") => {
    const { c } = pn;
    const ossa = [...z.giunti];
    const Z = new Tubo(ossa, z.davanti ? [0, 0.1, 1] : [0, -0.3, 1], 6);
    const F = Z.sagoma(V);
    piede(F, z);
    const lontana = modo === "lontana";
    const o: Pezzo = {
      ...base,
      base: lontana ? K.lontano : K.manto,
      luce: z.davanti ? [6 * s, -5 * s] : [8 * s, -9 * s],
      deco: (c) => {
        const crema = lontana ? K.cremaLontana : K.crema;
        // la crema dentro la zampa
        const dentro = -z.d;
        if (z.davanti) zona(V, Z, 0, 0.96, (u) => dentro * lerp(0.1, 1.15, clamp(u / 0.42)), () => dentro * 2.1, 20, 7).colora(c, crema); // continua quella del petto
        // e quella del petto scende a punta sulla spalla: senza, il petto finiva dritto dove la zampa affiora
        if (z.davanti && modo === "nasce") {
          // in piedi, di fianco, sarebbe una striscia lungo la pancia
          const giu = lerp(lerp(0.42, 0.34, siede), 0.95, (1 - siede) * clamp((Math.abs(sinY) - 0.4) / 0.35));
          const punta = (u: number) => lerp(Math.PI, pancia(u), Math.sqrt(clamp((u - giu) / 0.28)));
          zona(V, CORPO, giu, 1, punta, (u) => TAU - punta(u), 30, 14).colora(c, crema);
        }
        if (!z.davanti) zona(V, Z, lerp(0.4, 0.72, siede), 0.96, () => dentro * 1.15, () => dentro * 2.1, 14, 5).colora(c, crema);
        strisce(V, Z, ZAMPE[`${z.davanti ? "davanti" : "dietro"}${z.d}`].map(([P, l]) => [P.map(([u, a]) => [u, a * z.d]), l] as Striscia)).colora(c, K.striscia);
        // la punta del piede chiara, sfumata a ciuffetti nel manto
        const q = sfera(V, z.punta);
        c.fillStyle = crema;
        c.beginPath();
        c.ellipse(q[0], q[1] + 2 * s, q[2] * 1.12, q[2] * 0.98, 0, 0, TAU);
        c.fill();
      },
    };
    if (modo === "nasce") {
      const a = V.pro(z.giunti[0]);
      const g = V.pro(z.giunti[1]);
      const p = V.pro(z.giunti[3]);
      // la spalla affiora verso il gomito, la coscia verso il ginocchio
      const [da, al] = z.davanti ? [[lerp(a[0], (g[0] + p[0]) / 2, 0.17), lerp(a[1], (g[1] + p[1]) / 2, 0.17)], [lerp(a[0], (g[0] + p[0]) / 2, 0.52), lerp(a[1], (g[1] + p[1]) / 2, 0.52)]] : [[a[0], a[1] - 16 * s], [lerp(a[0], g[0], 0.55), lerp(a[1], Math.max(g[1], a[1] + 24 * s), 0.75)]];
      pezzoNascente(pn, F, o, da, al);
    } else pezzo(pn, F, o);
    // le dita
    const { punta, avanti } = z;
    const dita = affiora(V.verso(avanti), -0.15, 0.25);
    if (dita > 0)
      for (const k of [-0.36, 0.34]) {
        const P = [-0.35, 0.12, 0.62].map((v) => {
          const h = Math.sqrt(Math.max(0, 1 - k * k - v * v));
          // la direzione in giù rispetto alle dita
          const giu = [0, avanti[2], -avanti[1]];
          return V.pro([0, 1, 2].map((j) => punta[j] + (avanti[j] * h + giu[j] * v + (j === 0 ? k : 0)) * punta[3]));
        });
        tratto(c, P, ow * 0.85 * dita, K.ink, [0.2, 0.5]);
      }
  };
  // quale sta davanti al tronco: conta il lato, e se è una zampa davanti o di dietro
  const davantiAlTronco = (z: Zampa) =>
    dorme > 0.5 ? (V.pro(z.giunti[3])[2] > 20 * s ? 1 : 0) : cambio(-z.d * sinY + cosY * (z.davanti ? 0.72 : -0.5), -0.03, 0.07, 0.02, occhio);
  const fondo = (z: Zampa) => V.pro(z.giunti[3])[2];
  const zampe = [...O.zampe].sort((a, b) => fondo(a) - fondo(b));
  const dietro = zampe.filter((z) => davantiAlTronco(z) < 1);
  const sopra = zampe.filter((z) => davantiAlTronco(z) > 0);
  const affiorata = (z: Zampa, modo: "dietro" | "nasce") => velo(pn, davantiAlTronco(z), (pn) => zampa(pn, z, modo));

  // ---------------------------------------------------------------- il tronco
  // di spalle, se la testa è bassa, il corpo le sta davanti: si disegna prima
  const bassa = (posa.dorme ?? 0) > 0.5 || (posa.sporge ?? 0) > 0.5 || (posa.collo ?? 0) < -0.4;
  const testaDietro = bassa && nuca[2] - V.pro(O.tronco[2])[2] < -52 * s;
  const tronco = () => {
    const F = CORPO.sagoma(V);
    const pelo = 1 - bagnato * 0.8;
    // il pelo: un accenno sul collo e sul petto; quando si gonfia si rizza tutta la schiena
    const nasce = (u: number, a: number, l: number, w = 11) => F.poli(ciuffo(V.pro, CORPO.pelle(u, a, 0.9), CORPO.fuori(u, a), CORPO.lungo(u).map((v) => -v), w, l));
    for (const [u, a, l] of [
      [0.93, 0, 9], [0.86, 0.5, 7], [0.87, -0.55, 8], [0.78, 0.1, 8],
      [0.72, 2.9, 11], [0.76, -2.75, 10], [0.67, 3.2, 10],
      [0.9, 1.5, 7], [0.89, -1.45, 7], [0.81, 1.65, 6], [0.8, -1.7, 7],
      [0.9, 2.3, 8], [0.84, -2.3, 8],
    ])
      nasce(u, a, l * pelo * (1 + gonfia * 1.7), 11 + gonfia * 4);
    if (gonfia > 0.03) {
      const rizza = (i: number) => 1 + 0.22 * Math.sin(i * 2.4);
      for (let i = 0; i < 13; i++) {
        const u = 0.98 - i * 0.075;
        const k = lerp(1, 0.55, i / 12) * rizza(i);
        nasce(u, 0.1 * (i % 2 ? 1 : -1), 25 * gonfia * k, 13);
        if (u > 0.55) for (const a of [0.75, 1.45]) for (const d of [-1, 1]) nasce(u - 0.02 * d, a * d, 20 * gonfia * k, 13);
      }
    }
    pezzo(pn, F, {
      ...base,
      luce: [11 * s, -12 * s],
      deco: (c) => {
        zona(V, CORPO, 0.1, 1, pancia, (u) => TAU - pancia(u), 30, 14).colora(c, K.crema);
        strisce(V, CORPO, SCHIENA).colora(c, K.striscia);
        // ciuffetti sul petto
        for (const [u, a] of [[0.83, 2.9], [0.77, 3.4], [0.7, 2.85], [0.65, 3.3], [0.88, 3.45]]) {
          const f = affiora(V.verso(CORPO.fuori(u, a)), 0.05, 0.4);
          if (f <= 0) continue;
          tratto(c, [[u + 0.012, a - 0.2], [u - 0.02, a], [u + 0.008, a + 0.18]].map(([p, q]) => V.pro(CORPO.pelle(p, q, 1.01))), ow * 0.8 * f, "rgba(130,92,58,.55)");
        }
        // l'ombra della testa sul collo
        if (testaDietro) return;
        c.save();
        c.globalCompositeOperation = "multiply";
        c.fillStyle = "rgba(168,128,122,.55)";
        c.beginPath();
        c.ellipse(T.cerchio[0] - 5 * s * pn.luce.lato, T.cerchio[1] + 15 * s, T.cerchio[2] * 0.98, T.cerchio[2] * 0.98, 0, 0, TAU);
        c.fill();
        c.restore();
      },
    });
  };

  // ------------------------------------------------- il cordino e l'involto di foglie
  const va = passo === 0 ? 0 : clamp(ampiezza);
  // segue il corpo in ritardo: un quarto di passo dopo
  const dondola = Math.sin((passo * (corsa > 0.5 ? 1 : 2)) - 1.5) * va * lerp(0.13, 0.3, corsa) + Math.sin(t * 1.3) * 0.025;
  const sbalzo = Math.sin(passo - 1.1) * va * corsa * 7;
  const LEGA = { u: 0.47, a: -1.42 };
  const giroCordino = (k: number) => {
    // dalla legatura gira sotto la pancia, risale davanti alla spalla sinistra e torna dal collo
    const a = LEGA.a - k * TAU;
    return [LEGA.u + (0.79 - LEGA.u) * Math.pow(Math.sin(Math.PI * k), 1.2), a];
  };
  const slacciato = posato > 0.5;
  const cordino = () => {
    let via: number[][] = [];
    let prima: { p: number[]; v: number } | undefined;
    const chiudi = () => {
      if (via.length > 1) {
        tratto(c, via, ow * 2.5, K.ink, [0.85, 0.85]);
        tratto(c, via, ow * 1.35, "#b8935f", [0.85, 0.85]);
      }
      via = [];
    };
    for (let i = 0; i <= 44; i++) {
      const [u, a] = giroCordino(i / 44);
      const ora = { p: V.pro(CORPO.pelle(u, a, 1.03)).slice(0, 2), v: V.verso(CORPO.fuori(u, a)) + 0.05 };
      // il punto esatto dove passa di là, fra un campione e l'altro
      if (prima && prima.v > 0 !== ora.v > 0) {
        const k = prima.v / (prima.v - ora.v);
        via.push(prima.p.map((q, j) => lerp(q, ora.p[j], k)));
      }
      if (ora.v > 0) via.push(ora.p);
      else chiudi();
      prima = ora;
    }
    chiudi();
  };
  // girando scivola dietro il fianco: prima si dipinge dietro al corpo, poi quello davanti affiora
  const involtoDavanti = cambio(V.verso(CORPO.fuori(LEGA.u, LEGA.a)), -0.17, -0.05, -0.12, occhio);
  const foglie = (pn: Penna) => {
    const { c } = pn;
    const n = CORPO.fuori(LEGA.u, LEGA.a);
    const vis = slacciato ? 0.6 : V.verso(n);
    const o = CORPO.pelle(LEGA.u, LEGA.a, 1.08);
    const p = V.pro(slacciato ? (O.daToccare ?? o) : o);
    if (slacciato) p[1] -= 10 * s;
    else p[1] += sbalzo * s;
    // a terra sta sdraiato, coi capi verso di lei
    const giace = slacciato ? (sinY < 0 ? 1 : -1) * 1.32 : 0;
    const stretto = lerp(0.62, 1, clamp(Math.abs(vis) * 1.4)); // di scorcio si assottiglia
    const foglia = (an0: number, l: number, col: string, i: number) => {
      const an = Math.PI / 2 + giace + an0 * stretto * (slacciato ? 0.72 : 1) - (slacciato ? 0 : dondola * (1 + i * 0.12));
      const [dx, dy] = [Math.cos(an), Math.sin(an)];
      const L = l * s;
      const Q = (k: number, h: number) => [p[0] + dx * L * k - dy * L * h * stretto, p[1] + dy * L * k + dx * L * h * stretto];
      const F = new Forma().poli(dritto(curva([Q(-0.22, 0), Q(0.12, 0.2), Q(0.5, 0.22), Q(1, 0.03), Q(0.5, -0.2), Q(0.12, -0.19)], 7, true)));
      pezzo(pn, F, {
        base: col,
        w: ow * 0.8,
        ink: "#28321d",
        luce: [4 * s, -4 * s],
        deco: (c) => {
          tratto(c, [Q(-0.1, 0), Q(0.5, 0.015), Q(0.95, 0.03)], ow * 0.8, "rgba(35,48,25,.6)", [0.6, 0]);
          for (const k of [0.25, 0.48, 0.7]) for (const h of [-1, 1]) tratto(c, [Q(k, 0), Q(k + 0.1, h * 0.12)], ow * 0.45, "rgba(35,48,25,.4)", [0.8, 0]);
        },
      });
    };
    for (const [i, [a, l, col]] of ([
      [-0.62, 46, "#54713a"],
      [0.62, 48, "#4c6836"],
      [-0.3, 58, "#6d8a48"],
      [0.32, 57, "#64813f"],
      [0.02, 62, "#7f9a55"],
    ] as const).entries())
      foglia(a, l, col, i);
    // la legatura: due giri e il fiocco di capi corti
    for (const k of [-3, 3]) tratto(c, [[p[0] - 13 * s * stretto, p[1] + (k - 1) * s], [p[0], p[1] + (k + 2) * s], [p[0] + 13 * s * stretto, p[1] + (k - 1) * s]], ow * 1.9, "#a37f4d", [0.6, 0.6]);
    for (const h of [-1, 1]) tratto(c, [[p[0], p[1] - 2 * s], [p[0] + h * 8 * s, p[1] - 14 * s], [p[0] + h * 17 * s, p[1] - (h > 0 ? 7 : 10) * s]], ow * 1.5, "#a37f4d", [0.7, 0]);
  };

  // ------------------------------------------------------------ in che ordine
  if (testaDietro) testa(pn, T, posa, K, t);
  coda(pn, 0, nC, false);
  if (involto > 0.5 && !slacciato && involtoDavanti < 1) foglie(pn);
  for (const z of dietro) zampa(pn, z, "lontana");
  for (const z of sopra) affiorata(z, "dietro");
  tronco();
  if (involto > 0.5 && !slacciato) cordino();
  const davantiCorpo = sopra.filter((z) => !z.davanti);
  for (const z of davantiCorpo) affiorata(z, "nasce");
  const sullInvolto = (z: Zampa) => slacciato && z.davanti && z.d === (occhio?.mano ?? (yaw > 0 ? -1 : 1));
  for (const z of sopra.filter((z) => z.davanti && !sullInvolto(z))) affiorata(z, "nasce");
  // le strisce della schiena passano anche sopra l'attacco: la pelle è una sola
  if (sopra.length) {
    c.save();
    c.clip(CORPO.sagoma(V).p);
    strisce(V, CORPO, SCHIENA).colora(c, K.striscia);
    c.restore();
  }
  if (involto > 0.5 && !slacciato) velo(pn, involtoDavanti, foglie);
  for (const [da, a, k] of davantiCoda) velo(pn, k, (pn) => coda(pn, da, a, true));
  if (slacciato) {
    if (involto > 0.5) foglie(pn);
    for (const z of O.zampe.filter(sullInvolto)) zampa(pn, z, "nasce");
  }
  if (!testaDietro) testa(pn, T, posa, K, t);
}

export const pupazzo: Pupazzo<PosaZara> = { id: "zara", scala: 1.5, disegna: zara };
