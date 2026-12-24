// cartoni/cel/cast/rocco/testa.ts — il muso di Rocco: corno, orecchie, occhi, bocca.
//
// Coordinate della testa: x verso la SUA sinistra, y in giù, z in avanti; zero al centro del cranio.
// Vale l'eccezione dei cartoni sugli occhi grandi (docs/STILE_CARTONI.md); il resto è la scheda.

import type { Penna } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, curva3, lerp, mix, ondeggia, palla } from "../../motore/numeri";
import { voltaOcchio } from "../../attrezzi/corpo/attacchi";
import { affiora, cambio, passa, velo } from "../../motore/passaggio";
import { ANCORE, type Colori, FANGO, INK, OMBRA, PIEGA } from "./colori";
import { cigliaGelate, pietra } from "./inverno";
import type { PosaRocco } from "./posa";
import { type Spazio, corno as ossoDelCorno } from "./scheletro";

const norma = (a: P): number[] => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const croce = (a: P, b: P): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Da che parte gira un contorno a schermo (il segno dell'area). */
const verso = (P: readonly P[]): number => P.reduce((a, p, i) => a + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0);

export function testa(pn: Penna, H: Spazio, posa: PosaRocco, C: Colori, t: number): void {
  const { c, w } = pn;
  const {
    chiuso = 0,
    gx = 0,
    gy = 0,
    bocca = 0,
    sorriso = 0.3,
    orecchie = [0, 0],
    pena = 0,
    pup = 0.5,
    felice = 0,
    bagnato = 0,
    vento = 0,
    fango = 0,
    cucciolo = 0,
    brina = 0,
    pietra: sassi = 0,
    ciglio = [0, 0],
    strizza = 0,
    naso = 0,
  } = posa;
  const CORNO = ossoDelCorno(cucciolo);
  const s = H.s;
  // il fango sale dal basso: agli occhi arriva per ultimo
  const infangato = clamp((fango - 0.62) / 0.15);
  const h = (x: number, y: number, z: number, r: number) => palla(H, [x, y, z], r);
  const linea = (P: readonly P[], k: number, col: string, punta?: P) => tratto(c, P.map((q) => H.pro(q)), w * k, col, punta);

  // ---------------------------------------------------------------- orecchie
  const orecchio = (pn: Penna, d: number, giu: number) => {
    const { c } = pn;
    const a = d * (0.5 + giu * 1.05);
    const su = norma([Math.sin(a), -Math.cos(a), -0.16 - 0.3 * giu]);
    const avanti = [d * 0.42, giu * 0.25, 1];
    const lungo = avanti[0] * su[0] + avanti[1] * su[1] + avanti[2] * su[2];
    const N = norma(avanti.map((q, i) => q - su[i] * lungo));
    const W = croce(su, N);
    const base = [d * 60, -66, -22];
    const soffio = vento * (1 + 0.3 * ondeggia(t * 2.6, d));
    const A = (u: number, v: number, n = 0) => {
      const q = H.pro([0, 1, 2].map((i) => base[i] + W[i] * u * d + su[i] * v + N[i] * n));
      const k = Math.pow(Math.max(0, v) / 120, 2);
      return [q[0] + soffio * k * 34 * s, q[1] + Math.abs(soffio) * k * 14 * s, q[2], q[3]];
    };
    // tonda, a coppa: il bordo davanti, il dorso dietro
    const BORDO = [
      [-13, -10],
      [-31, 26],
      [-43, 64],
      [-36, 98],
      [-8, 118],
      [22, 110],
      [40, 78],
      [34, 34],
      [14, -10],
    ];
    const giro = (k: number, n: number) => curva(BORDO.map(([u, v]) => A(u * k, (v - 52) * k + 52, n)), 6, true);
    // stesso verso dei gusci, se no dove si sovrappongono si bucano
    const orlo = giro(1, 0);
    const F = new Forma().poli(verso(orlo) > 0 ? orlo : [...orlo].reverse());
    const dorso = [
      [0, 4, 17],
      [-2, 34, 25],
      [-3, 66, 28],
      [-3, 92, 21],
    ].map(([u, v, r]) => {
      const q = A(u, v, -14);
      return [q[0], q[1], r * q[3]];
    });
    F.catena(dorso);
    const n = H.gira(N)[2];
    pezzo(pn, F, {
      base: C.base,
      ombra: OMBRA,
      luce: [8 * s, -8 * s],
      w,
      ink: INK,
      deco: (c) => {
        if (n > 0.04) {
          const G = new Path2D();
          giro(0.7, 2).forEach((q, i) => (i ? G.lineTo(q[0], q[1]) : G.moveTo(q[0], q[1])));
          c.fillStyle = C.dentro;
          c.fill(G);
          // il fondo della coppa, in ombra
          c.save();
          c.clip(G);
          const f = A(0, 22, -8);
          const g = c.createRadialGradient(f[0], f[1], 4 * s, f[0], f[1], 62 * s);
          g.addColorStop(0, "rgba(62,40,38,.62)");
          g.addColorStop(1, "rgba(62,40,38,0)");
          c.fillStyle = g;
          c.fill(G);
          c.restore();
        } else tratto(c, [A(2, 6, -36), A(-3, 40, -40), A(-4, 74, -36)], w * 0.9, PIEGA);
        C.sulleOrecchie?.(c);
      },
    });
    // l'orlo di setole corte
    const O = giro(1, 0);
    const m = A(0, 55);
    for (let i = 13; i < 38; i += 2) {
      const q = O[i];
      // di taglio l'orlo passa davanti al dorso: lì le setole non si vedono
      if (dorso.some((p, j) => j > 0 && [0, 0.5, 1].some((u) => Math.hypot(q[0] - lerp(dorso[j - 1][0], p[0], u), q[1] - lerp(dorso[j - 1][1], p[1], u)) < lerp(dorso[j - 1][2], p[2], u) * 0.94))) continue;
      const l = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1;
      const e = [(q[0] - m[0]) / l, (q[1] - m[1]) / l];
      const L = (6 + ((i * 7) % 5)) * s;
      tratto(c, [q, [q[0] + e[0] * L * 0.6, q[1] + e[1] * L * 0.6], [q[0] + e[0] * L + 1.5 * s, q[1] + e[1] * L]], w * 0.75, INK, [1, 0]);
    }
  };
  // da davanti le orecchie spuntano da dietro il cranio; di lato e di spalle quella vicina gli sta sopra
  const davanti = (d: number) => passa(cambio(H.gira([d * 0.75, 0, -0.4])[2], 0.01, 0.05, 0.02, posa.occhio));
  const quanto = (d: number) => (d < 0 ? orecchie[0] : orecchie[1]);
  const lati = [-1, 1].sort((a, b) => H.gira([a, 0, 0])[2] - H.gira([b, 0, 0])[2]);
  for (const d of lati) if (davanti(d).dietro) orecchio(pn, d, quanto(d));

  // ------------------------------------------------------------------- corno
  const corno = (pn: Penna) => {
    const F = new Forma().arto(CORNO.map(([x, y, z, r]) => h(x, y, z, r)));
    pezzo(pn, F, {
      base: C.corno,
      w,
      ink: INK,
      luce: [8 * s, -4 * s],
      ombra: "rgb(184,158,146)",
      deco: (c) => {
        // gli anelli di crescita, solo alla base
        for (const [x, y, z, r] of cucciolo > 0.5 ? [] : [
          [1, 25, 147, 26],
          [4, 17, 154, 24],
          [8, 8, 160, 21.5],
        ]) {
          const giro: number[][] = [];
          for (let a = -2.6; a <= 2.6; a += 0.2)
            if (H.gira([Math.sin(a), 0, Math.cos(a)])[2] > 0.12) giro.push(H.pro([x + r * Math.sin(a), y + 5 * Math.sin(a) + 6 * Math.cos(a), z + r * 0.8 * Math.cos(a)]));
          if (giro.length > 2) tratto(c, giro, w * 0.8, "rgba(104,78,52,.6)");
        }
        C.addosso?.(c);
        if (sassi > 0) pietra(H, CORNO, sassi)(c);
        if (bagnato > 0) tratto(c, CORNO.slice(1, 4).map(([x, y, z, r]) => H.pro([x + r * 0.35, y, z + r * 0.8])), 5 * s, `rgba(255,255,255,${0.6 * bagnato})`);
      },
    });
  };
  const cornoDavanti = passa(cambio(H.gira([0, -0.1, 1])[2], -0.1, 0, -0.05, posa.occhio));
  if (cornoDavanti.dietro) corno(pn);

  // ------------------------------------------------------------ cranio e muso
  const mas = bocca * 20;
  const J = new Forma().gusci([h(0, 82 + mas, 98, 48), h(0, 66, 40, 58)]);
  if (bocca > 0.05) pezzo(pn, J, { base: C.lontana, ombra: OMBRA, w, ink: INK, luce: [8 * s, -6 * s], deco: C.addosso });
  const K = new Forma()
    .gusci([h(-10, -12, 0, 99), h(10, -12, 0, 99), h(-42, 38, 34, 62), h(42, 38, 34, 62)])
    .gusci([h(-38, 30, 36, 62), h(38, 30, 36, 62), h(-27, 54, 112, 49), h(27, 54, 112, 49), h(0, 22, 104, 50)])
    // il labbro di sopra, morbido, che sporge appena
    .gusci([h(-22, 56, 116, 47), h(22, 56, 116, 47), h(0, 70, 138, 32)]);
  pezzo(pn, K, {
    base: C.base,
    luce: [17 * s, -20 * s],
    w,
    ink: INK,
    ombra: OMBRA,
    deco: (c) => {
      const alone = (p: P, r: number, col: string, f: number) => {
        const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
        g.addColorStop(0, `rgba(${col},${f})`);
        g.addColorStop(0.55, `rgba(${col},${f * 0.62})`);
        g.addColorStop(1, `rgba(${col},0)`);
        c.fillStyle = g;
        c.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r);
      };
      const chiaro = [1, 3, 5].map((i) => parseInt(C.chiaro.slice(i, i + 2), 16)).join(",");
      const muso = affiora(H.gira([0, 0, 1])[2], -0.35, 0.1);
      if (muso > 0) alone(H.pro([0, 74, 128]), 88 * s, chiaro, muso);
      C.addosso?.(c);
      for (const d of [-1, 1]) {
        const n = H.gira([d * 0.75, 0, 0.65])[2];
        const f = affiora(n, 0.04, 0.4);
        if (f <= 0) continue;
        alone(H.pro([d * 76, 38, 62]), 36 * s, "206,112,88", 0.32 * clamp(n * 2) * (1 - 0.4 * bagnato) * (1 - 0.8 * infangato));
        // sotto l'occhio, la guancia, il lato del muso
        linea([[d * 54, 34, 94], [d * 74, 36, 72], [d * 90, 24, 44]], 0.9 * f, PIEGA);
        linea([[d * 98, -24, 14], [d * 105, 18, 8], [d * 92, 58, 12]], f, PIEGA);
        linea([[d * 62, 12, 96], [d * 58, 30, 112], [d * 62, 48, 118]], 0.7 * f, PIEGA);
      }
      const fronte = affiora(H.gira([0, -0.4, 1])[2], 0.05, 0.45);
      if (fronte > 0) {
        linea([[-30, -62, 78], [0, -57, 88], [30, -62, 78]], 0.8 * fronte, PIEGA);
        linea([[-22, -76, 68], [0, -72, 76], [22, -76, 68]], 0.6 * fronte, PIEGA);
        // il corno di dietro: appena un bozzo sotto la pelle
        linea([[-15, -25, 98], [-6, -33, 100], [4, -34, 100], [15, -26, 99]], fronte, PIEGA);
        // la pelle che fa l'orlo al corno
        linea([[-31, 26, 140], [-19, 9, 141], [2, 2, 142], [23, 10, 141], [32, 26, 140]], fronte, PIEGA);
      }
      const nuca = affiora(-H.gira([0, 0, 1])[2], 0.1, 0.6);
      if (nuca > 0) linea([[-34, 2, -88], [0, 14, -99], [34, 2, -88]], nuca, PIEGA);
      if (bagnato > 0) {
        const col = `rgba(232,240,250,${0.55 * bagnato})`;
        const L = pn.luce.lato < 0 ? -1 : 1;
        const sx = H.gira([1, 0, 0])[0] >= 0 ? L : -L;
        linea([[sx * 20, -96, 40], [sx * 48, -84, 42], [sx * 68, -64, 40]], (5 * s) / w, col);
        linea([[sx * 34, 26, 152], [sx * 46, 34, 142], [sx * 54, 46, 132]], (4 * s) / w, col);
      }
    },
  });

  // --------------------------------------------------------------- lineamenti
  const viso = H.gira([0, 0, 1])[2];
  /** quello che sta sul lato che gira via non esce dal contorno */
  const dentro = (fai: () => void) => {
    c.save();
    c.clip(K.p);
    fai();
    c.restore();
  };
  for (const d of [-1, 1]) {
    const n = H.gira([d * 0.45, -0.05, 0.9])[2];
    const f = affiora(n, 0, 0.3);
    if (f <= 0) continue;
    dentro(() => {
      const q = H.pro([d * 37, 56, 153]);
      const giro = Math.atan2(H.gira([1, 0, 0])[1], H.gira([1, 0, 0])[0]);
      c.fillStyle = INK;
      c.beginPath();
      c.ellipse(q[0], q[1], 10.5 * (1 + 0.3 * naso) * q[3] * Math.max(0.35, n) * f, 7.5 * (1 + 0.35 * naso) * q[3] * f, giro + d * 0.45, 0, TAU);
      c.fill();
      linea([[d * 27, 48, 160], [d * 39, 43 - 4 * naso, 154], [d * 50, 50, 144]], 0.9 * f, PIEGA);
    });
  }
  velo(pn, cambio(viso, -0.5, -0.2, -0.45, posa.occhio), (pn) => {
    const { c } = pn;
    const linea = (P: readonly P[], k: number, col: string, punta?: P) => tratto(c, P.map((q) => H.pro(q)), w * k, col, punta);
    // aprendo la bocca gli angoli scendono con la mandibola
    const angolo = 74 - sorriso * 13 + mas * 0.45;
    const M = [
      [-64, angolo, 96],
      [-42, 88 + sorriso * 3, 130],
      [-16, 95 + sorriso * 1.5, 151],
      [0, 99, 157],
      [16, 95 + sorriso * 1.5, 151],
      [42, 88 + sorriso * 3, 130],
      [64, angolo, 96],
    ];
    // Il labbro lontano gira attorno al muso: si ferma dove a schermo quasi non avanza più,
    // se no l'angolo della bocca si ripiega e sale verso la narice.
    const lato = H.gira([1, 0, 0])[2] < 0 ? 1 : -1; // il lato lontano
    const labbro = curva3(M, 8);
    const meta = (labbro.length - 1) / 2;
    const lontano = (lato > 0 ? labbro.slice(meta) : labbro.slice(0, meta + 1).reverse()).map((q) => [...q]);
    const vicino = lato > 0 ? labbro.slice(0, meta) : labbro.slice(meta + 1).reverse();
    const avanza = (p: P, q: P) => lato * H.gira(norma([q[0] - p[0], q[1] - p[1], q[2] - p[2]]))[0] - 0.35;
    let fin = 0;
    while (fin < lontano.length - 1 && avanza(lontano[fin], lontano[fin + 1]) > 0) fin++;
    // il punto esatto dove gira, fra un campione e l'altro: così girando la testa non scatta
    if (fin > 0 && fin < lontano.length - 1) {
      const prima = avanza(lontano[fin - 1], lontano[fin]);
      const dopo = avanza(lontano[fin], lontano[fin + 1]);
      const u = prima / (prima - dopo) - 0.5;
      const accanto = lontano[u < 0 ? fin - 1 : fin + 1];
      lontano[fin] = lontano[fin].map((v, i) => lerp(v, accanto[i], Math.abs(u)));
    }
    const orizzonte = Math.abs(lontano[fin][0]);
    const su = [...vicino, ...lontano.slice(0, fin + 1)];
    if (bocca > 0.05 && su.length > 2) {
      const giu = [...su].reverse().map(([x, y, z]) => {
        // la bocca si chiude a punta ai due angoli: quello vicino, e dove finisce il labbro che si vede
        const k = 1 - Math.pow(Math.min(1, Math.abs(x) / (x * lato > 0 ? orizzonte : 64)), 2);
        return [x * lerp(1, 0.86, k), y + (12 + mas * 1.35) * k, z - 14 * k];
      });
      const f = new Path2D();
      su.concat(giu)
        .map((q) => H.pro(q))
        .forEach((q, i) => (i ? f.lineTo(q[0], q[1]) : f.moveTo(q[0], q[1])));
      f.closePath();
      // di profilo la bocca resta dentro il muso e la mandibola
      const muso = new Path2D();
      muso.addPath(K.p);
      muso.addPath(J.p);
      c.save();
      c.clip(muso);
      c.fillStyle = "#5f2c2c";
      c.fill(f);
      c.save();
      c.clip(f);
      const l = H.pro([0, 118 + mas * 0.9, 118]);
      c.fillStyle = "#c67a70";
      c.beginPath();
      c.ellipse(l[0], l[1], 38 * s, 20 * s, 0, 0, TAU);
      c.fill();
      c.restore();
      c.strokeStyle = INK;
      c.lineWidth = w * 0.9;
      c.stroke(f);
      c.restore();
    }
    if (su.length > 1) linea(su, 1.6, INK, [0.1, 0.1]);
    for (const d of [-1, 1]) {
      const f = affiora(H.gira([d, 0, 0.3])[2], 0.12, 0.4);
      if (f > 0) linea([[d * 62, angolo - 9, 92], [d * 70, angolo + 1, 88], [d * 68, angolo + 11, 90]], 1.1 * f, INK);
    }
  });
  // occhi e sopracciglia: prima quello lontano
  const su = (d: number) => 20 * (d < 0 ? ciglio[0] : ciglio[1]);
  // a testa china il capo interno, che sporge di più, scenderebbe da solo: un cipiglio che nessuno ha chiesto
  const china = clamp(H.gira([0, 0, 1])[1]);
  // un sopracciglio che scende si porta dietro la palpebra
  const chiusoDi = (d: number) => Math.max(chiuso, Math.min(0.6, chiuso - su(d) * 0.02));
  for (const d of lati) {
    const fai = (pn: Penna) => {
      const { c } = pn;
      const linea = (P: readonly P[], k: number, col: string, punta?: P) => tratto(c, P.map((q) => H.pro(q)), w * k, col, punta);
      // di tre quarti l'occhio lontano resta un po' voltato verso di noi: di taglio sarebbe una scheggia
      const via = H.gira([d, 0, 0])[2];
      const a = lerp(0.72, 0.36, viso > 0 ? clamp((-via - 0.25) / 0.35) : 0);
      occhio(pn, H, [d * 67, -8, 74], [Math.cos(a) * 25, 0, -d * Math.sin(a) * 25], [0, 28, 4], {
        chiuso: Math.max(chiusoDi(d), voltaOcchio((q) => H.gira(q)[2], d, a, 0.52)),
        gx,
        gy,
        iride: "#80664a",
        iride2: "#3f3022",
        pelle: mix(C.base, FANGO.scuro, 0.8 * infangato),
        ink: "#241914",
        w,
        pup,
        felice,
        ciglia: 1,
        irr: 0.93,
        sotto: Math.max(felice * 0.5, strizza),
      });
      const f = affiora(H.gira([d * 0.7, -0.3, 0.6])[2], 0.02, 0.3);
      if (f > 0)
        linea([[d * 42, -52 - pena * 16 - su(d) * 0.8 - 30 * china, 88], [d * 64, lerp(-61, -57, pena) - su(d) - 24 * china, 73], [d * 88, -46 + pena * 8 - su(d) * 0.7, 46]], 2 * f, INK, [0.2, 0]);
    };
    const n = H.gira([d * 0.66, 0, 0.75])[2];
    const f = viso > 0 ? cambio(n, 0.04, 0.24, 0.12, posa.occhio) : cambio(n, 0.12, 0.34, 0.2, posa.occhio);
    if (f <= 0) continue;
    if (H.gira([d, 0, 0])[2] < 0 || n < 0.5) dentro(() => velo(pn, f, fai));
    else velo(pn, f, fai);
  }
  if (brina > 0) dentro(() => cigliaGelate(pn, H, brina, chiusoDi, pena, su));
  velo(pn, cornoDavanti.sopra, corno);
  for (const d of lati) velo(pn, davanti(d).sopra, (pn) => orecchio(pn, d, quanto(d)));
}
