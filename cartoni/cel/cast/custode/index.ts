// cartoni/cel/cast/custode/index.ts — il Custode Rèmolo: una testuggine di lago vecchissima.
//
// saga/bible/comprimari/custode-anziano.md: il guscio lisciato da anni di riposo contro le pietre
// antiche, chiaro, senza più placche; colori #b8a488 · #9b968c, occhi verde-acqua slavati #a8b8a0.
// Con `rivalba: true` è l'altro Custode, quello del masso di ep02. Parla poco e dopo un respiro che si vede; saluta e indica allungando il collo, piano.
import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, curva, lerp, mix, palla, terna } from "../../motore/numeri";
import { Cranio } from "../lince/cranio";
import { voltaOcchio } from "../../attrezzi/corpo/attacchi";
import { Tubo, sfera, vista, zona } from "../../attrezzi/corpo/pelle";
import { piede } from "../zara/scheletro";
import type { PosaCustode } from "./posa";

const REMOLO = { guscio: "#b8a488", chiaro: "#d9c9a8", orlo: "#a08c70", pelle: "#9b968c", scura: "#7c776f", gola: "#bdb6a2", unghie: "#ddd4bf", ink: "#322923", becco: "#847c6c" };
/** Il Custode di Rivalba (ep02): un altro, più giovane. Il guscio è bruno-verde e le placche si vedono ancora. */
const RIVALBA: typeof REMOLO = { guscio: "#8f8460", chiaro: "#b3a77c", orlo: "#6f6546", pelle: "#878a72", scura: "#66695a", gola: "#b4b08e", unghie: "#d5cdb2", ink: "#2c2720", becco: "#6d6c58" };
const TESTA = new Cranio([
  [0, -4, -4, 38],
  [-13, 6, 8, 30],
  [13, 6, 8, 30],
  [0, 8, 30, 25],
]);

function custode(pn: Penna, { x, y, s, t }: Posto, posa: PosaCustode): void {
  const giovane = Boolean(posa.rivalba);
  const K = giovane ? RIVALBA : REMOLO;
  const segno = giovane ? 1.9 : 1; // quanto si vedono le placche
  const { c, w } = pn;
  const { yaw = 0.8, testaYaw = yaw, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, pup = 0.4, bocca = 0, sorriso = 0.1, felice = 0, resp = Math.sin(t * 1.1), passo = 0, collo = 0.6, respiro = 0, seduto = passo ? 0 : 1 } = posa;
  const V = vista(x, y, s, yaw);
  const fase = passo / TAU;
  const va = passo ? 1 : 0;
  const giu = 13 * seduto; // seduto, il guscio poggia dietro
  const dondola = Math.sin(TAU * 2 * fase) * 2.5 * va;
  /** un punto del guscio: giro attorno (0 = davanti), salita 0 orlo … 1 cima. Davanti l'orlo si alza: di lì esce il collo */
  const G = (a: number, h: number, k = 1): number[] => {
    const e = (h * Math.PI) / 2;
    const r = Math.cos(e) * k;
    const z = Math.cos(a) * 126 * r;
    const bocca = 11 * Math.max(0, Math.cos(a)) ** 6 * (1 - h) ** 3;
    const yy = -54 - bocca - Math.sin(e) * (102 + resp * 0.8) * k + giu * (0.35 - z / 200) + dondola * (z / 126);
    return [Math.sin(a) * 100 * r, yy, z - 6];
  };
  const pezzi: { z: number; fai: () => void }[] = [];
  const fondo = (p: P) => V.pro(p)[2] / s;
  const o0 = { base: K.pelle, w, ink: K.ink, ombra: "rgb(186,164,172)" };

  // la coda, corta
  pezzi.push({
    z: fondo([0, 0, -140]) > 0 ? 60 : -300,
    fai: () => pezzo(pn, new Forma().arto([[0, -36, -108, 15], [6, -22, -138, 9], [16 + Math.sin(t * 0.9) * 3, -9, -158, 4]].map((q) => sfera(V, q))), { ...o0, luce: [3 * s, -4 * s] }),
  });
  // le zampe: colonne larghe che escono da SOTTO l'orlo. Il guscio si disegna dopo e copre l'attacco
  for (const [d, dav, sf] of [[-1, 1, 0.25], [1, 1, 0.75], [-1, 0, 0], [1, 0, 0.5]] as const) {
    const p = piede(fase + sf, 0.72, 58, 13);
    const z0 = dav ? lerp(76, 84, seduto) : lerp(-74, -64, seduto);
    const lato = dav ? lerp(74, 62, seduto) : 80;
    const F = [d * lato, -14 + p.y * va, z0 + p.z * va + 8];
    const lontana = V.verso([d * 0.8, 0, dav ? 0.6 : -0.6]) < 0;
    pezzi.push({
      z: lontana ? -200 + fondo([d * lato, 0, z0]) * 0.1 : (dav && fondo([d * lato, 0, z0]) > fondo([0, 0, 118]) ? 70 : -20) + fondo([d * lato, 0, z0]) * 0.1,
      fai: () => {
        const Z = [[d * 56, -62, z0 - 4, 25], [d * lerp(56, lato, 0.75), -42 + p.y * va * 0.4, lerp(z0, F[2], 0.5), 25], [F[0], -26 + p.y * va * 0.8, F[2] - 3, 21], [...F, 19]];
        const q = V.pro([F[0], -54, lerp(z0, F[2], 0.4)]);
        pezzo(pn, new Forma().arto(Z.map((v) => sfera(V, v))).gusci([sfera(V, [...F, 19]), sfera(V, [F[0], F[1] + 2, F[2] + 12, 16])]), {
          ...o0,
          base: lontana ? mix(K.pelle, K.scura, 0.7) : K.pelle,
          luce: [6 * s, -6 * s],
          deco: (c) => {
            // le squame grosse sul davanti
            for (const [dx, dy] of [[-9, -20], [5, -16], [-2, -30], [11, -29], [-12, -36]]) {
              const m = V.pro([F[0] + dx, F[1] + dy, F[2] + 14]);
              tratto(c, [[m[0] - 7 * s, m[1] - 2 * s], [m[0], m[1] + 4 * s], [m[0] + 7 * s, m[1] - 2 * s]], w * 0.8, "rgba(74,66,60,.6)");
            }
            for (const k of [-11, 0, 11]) {
              const u = sfera(V, [F[0] + k, F[1] + 9, F[2] + 24 - Math.abs(k) * 0.4, 5.5]);
              c.fillStyle = K.unghie;
              c.beginPath();
              c.ellipse(u[0], u[1], u[2] * 0.9, u[2] * 1.2, 0, 0, TAU);
              c.fill();
              c.strokeStyle = K.ink;
              c.lineWidth = w * 0.7;
              c.stroke();
            }
            // l'ombra che il guscio le fa addosso
            c.save();
            c.globalCompositeOperation = "multiply";
            c.fillStyle = "rgba(150,128,130,.7)";
            c.beginPath();
            c.ellipse(q[0], q[1], 48 * s, 17 * s, 0, 0, TAU);
            c.fill();
            c.restore();
          },
        });
      },
    });
  }

  // il guscio: il piastrone sta sotto le zampe vicine, la cupola sopra tutte
  const giro = Array.from({ length: 90 }, (_, i) => (i / 90) * TAU);
  pezzi.push({
    z: -100,
    fai: () => {
      const sotto = giro.map((a) => sfera(V, [G(a, 0)[0] * 0.94, G(a, 0)[1] * 0.75 + 4, G(a, 0)[2] * 0.94, 5]));
      pezzo(pn, new Forma().gusci(sotto), { base: K.gola, w, ink: K.ink, luce: [4 * s, -8 * s] });
    },
  });
  pezzi.push({
    z: 100,
    fai: () => {
      const cupola = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].flatMap((h) => giro.map((a) => [...V.pro(G(a, h)).slice(0, 2), 2 * s]));
      const vede = (a: number, h: number) => V.verso([Math.sin(a) * Math.cos(h * 1.5), -Math.sin(h * 1.5), Math.cos(a) * Math.cos(h * 1.5)]) > 0.02;
      pezzo(pn, new Forma().gusci(cupola), {
        base: K.guscio, w, ink: K.ink, luce: [15 * s, -17 * s], ombra: "rgb(196,168,170)",
        deco: (c) => {
          // l'usura: la cima è più chiara, levigata dalle pietre
          const m = V.pro(G(yaw < 0 ? 1.2 : -1.2, 0.8));
          for (const [r, al] of [[92, 0.28], [62, 0.3]]) {
            c.fillStyle = `rgba(226,212,182,${al / (giovane ? 2.4 : 1)})`;
            c.beginPath();
            c.ellipse(m[0] + 18 * s * pn.luce.lato, m[1] - 4 * s, r * s, r * 0.5 * s, 0.1, 0, TAU);
            c.fill();
          }
          const linea = (Q: P[], sp: number, col: string) => {
            let via: number[][] = [];
            const chiudi = () => {
              if (via.length > 2) tratto(c, via, sp, col, [0.2, 0.2]);
              via = [];
            };
            for (const [a, h] of Q) vede(a, h) ? via.push(V.pro(G(a, h)).slice(0, 2)) : chiudi();
            chiudi();
          };
          const arco = (h: number, da = 0, a = TAU) => Array.from({ length: 41 }, (_, i) => [lerp(da, a, i / 40), h + Math.sin(i * 1.3) * 0.004]);
          // gli anelli di crescita, e il ricordo delle placche: quasi via
          linea(arco(0.13, 0.4, TAU + 0.4), w * 1.3, "rgba(84,66,50,.75)");
          linea(arco(0.44, 0.5, 2.6), w * 0.8 * segno, `rgba(74,60,44,${0.42 * segno})`);
          linea(arco(0.44, 3.5, 5.9), w * 0.8 * segno, `rgba(74,60,44,${0.42 * segno})`);
          linea(arco(0.7, 0.9, 5.2), w * 0.8 * segno, `rgba(74,60,44,${0.36 * segno})`);
          for (const a of [0.55, 1.35, 2.2, 3.14, 4.05, 4.95, 5.75]) linea(Array.from({ length: 12 }, (_, i) => [a + Math.sin(a * 5) * 0.05 * i * 0.1, 0.14 + i * 0.048]), w * 0.8 * segno, `rgba(74,60,44,${0.38 * segno})`);
          // l'orlo, a tacche
          for (let i = 0; i < 22; i++) linea([0, 0.045, 0.09, 0.125].map((h) => [(i / 22) * TAU + 0.1, h]), w * 0.9, "rgba(84,66,50,.55)");
          // due graffi vecchi
          linea([[-1.9, 0.36], [-1.75, 0.3], [-1.62, 0.31]], w, "rgba(238,226,198,.8)");
          linea([[1.5, 0.55], [1.66, 0.5], [1.8, 0.52]], w, "rgba(238,226,198,.8)");
        },
      });
    },
  });

  // il collo e la testa
  const k = clamp(collo, 0, 1.1);
  const cima = [0, lerp(-72, -158, k), lerp(140, 172, k)];
  // esce basso da sotto l'orlo, poi sale
  const ossa = [[0, -40, 62, 25], [0, -40, 108, 25], [0, lerp(-46, -64, k), lerp(130, 146, k), 25 + respiro * 5], [0, lerp(-60, -114, k), lerp(138, 162, k), 23 + respiro * 7], [...cima, 23]];
  const N = V.pro(cima);
  const o = { yaw: testaYaw, pitch: testaPitch, roll: testaRoll, s: N[3] * 1.12 };
  const su = terna([0, 0, 0], o).gira([0, -14, 14]);
  const H = terna([N[0] + su[0] * o.s, N[1] + su[1] * o.s, N[2] + su[2] * o.s], o);
  const h = ([a, b, z, r]: P) => palla(H, [a, b, z], r);
  const pro = (p: P) => H.pro(p);
  const gz = (p: P) => H.gira(p)[2];
  const davanti = V.verso([0, 0, 1]) > -0.15;
  const T = new Tubo(ossa, [0, -1, -0.4]);
  /** il collo: tutto intero sotto la cupola, e sopra solo la parte già uscita dall'orlo */
  const ilCollo = (da: number) => () => {
      const [b, e] = [V.pro(T.centro(da)), V.pro(T.centro(da + 0.16))];
      pezzo(pn, T.sagoma(V, new Forma(), da), {
        ...o0,
        luce: [7 * s, -7 * s],
        sfuma: davanti ? [b[0], b[1] + 14 * s, e[0], e[1]] : null,
        deco: (c) => {
          zona(V, T, 0, 1, () => 2.1, () => TAU - 2.1, 20, 8).colora(c, K.gola);
          // le grinze del collo: si stirano quando esce
          for (let i = 1; i < 9; i++) {
            const u = i / 9.5;
            for (const d of [-1, 1]) {
              if (V.verso(T.fuori(u, d * 1.5)) < 0) continue;
              tratto(c, [0.6, 1.2, 1.9, 2.5].map((a) => V.pro(T.pelle(u + Math.sin(a * 2 + i) * 0.012, a * d, 1.005))), w * lerp(1.1, 0.75, k), "rgba(76,68,62,.55)");
            }
          }
          c.save();
          c.globalCompositeOperation = "multiply";
          c.fillStyle = "rgba(170,146,146,.6)";
          c.beginPath();
          c.ellipse(N[0] - 3 * s, N[1] + 8 * s, 34 * s, 22 * s, 0, 0, TAU);
          c.fill();
          c.restore();
        },
      });
  };
  // il petto: la pelle chiara tra le spalle e il collo, sotto l'orlo. Da lì il collo sale senza un capo tondo
  pezzi.push({ z: davanti ? 45 : -420, fai: () => pezzo(pn, new Forma().gusci([[-46, -46, 74, 22], [46, -46, 74, 22], [0, -42, 112, 25]].map((q) => sfera(V, q))), { ...o0, base: K.gola, luce: [4 * s, -5 * s] }) });
  pezzi.push({ z: davanti ? 50 : -410, fai: ilCollo(0) });
  if (davanti) pezzi.push({ z: 390, fai: ilCollo(0.42) });
  pezzi.push({
    z: davanti ? 400 : -400,
    fai: () => {
      // la testa
      const F = new Forma().gusci(TESTA.sfere.map(h));
      if (bocca > 0.04) F.gusci([h([0, 21 + bocca * 9, 30, 13]), h([0, 14, 6, 26])]);
      pezzo(pn, F, {
        ...o0,
        luce: [6 * s, -7 * s],
        deco: (c) => {
          TESTA.sotto(H, [[0, -28], [20, -30], [45, -28], [70, -24], [92, -28], [104, -34]]).colora(c, K.gola);
          // le grinze della fronte e della tempia
          for (const Q of [[[-20, 52], [0, 56], [20, 52]], [[-26, 64], [0, 69], [26, 64]], [[72, 20], [80, 8], [78, -6]], [[-72, 20], [-80, 8], [-78, -6]], [[86, 14], [93, 2], [90, -10]], [[-86, 14], [-93, 2], [-90, -10]]])
            if (gz(Cranio.verso(Q[1][0], Q[1][1])) > 0.1) tratto(c, Q.map(([a, b]) => pro(TESTA.pelle(a, b))), w * 0.85, "rgba(76,68,62,.6)");
          // chiazze slavate
          for (const [a, b, r] of [[-104, 30, 9], [-122, 12, 7], [110, 34, 8], [128, 10, 9], [160, 34, 9], [-160, 44, 7]]) {
            if (gz(Cranio.verso(a, b)) < 0.15) continue;
            const q = pro(TESTA.pelle(a, b));
            c.fillStyle = "rgba(200,192,170,.6)";
            c.beginPath();
            c.ellipse(q[0], q[1], r * s, r * 0.75 * s, 0, 0, TAU);
            c.fill();
          }
        },
      });
      const lon = Math.sin(testaYaw) < 0 ? -1 : 1;
      // oltre il profilo il becco è di là: resta l'occhio, finché la guancia non lo copre
      if (gz([0, 0, 1]) > -0.05) {
        if (bocca > 0.04) {
          const m = bocca * 15;
          const Q = [[-22, 19, 40], [-9, 19, 53], [0, 21, 56], [9, 19, 53], [22, 19, 40], [11, 21 + m, 46], [-11, 21 + m, 46]].map(pro);
          pezzo(pn, new Forma().poli(curva(Q, 6, true)), { base: "#7a453f", w: w * 0.7, ink: K.ink, forza: 0 });
        }
        // la bocca: il taglio lungo del becco, che gira fin sotto l'occhio
        for (const d of gz([1, 0, 0]) * lon < -0.88 ? [-lon] : [-1, 1])
          tratto(c, [[0, 20, 57], [d * 9, 17, 54], [d * 22, 19, 42], [d * 34, 15 - sorriso * 8, 22]].map(pro), w * 1.4, K.ink, [0.8, 0.1]);
        for (const d of [-1, 1])
          if (gz([d * 0.3, 0, 0.95]) > 0.1) {
            const q = pro([d * 5, 2, 55]);
            c.fillStyle = K.ink;
            c.beginPath();
            c.ellipse(q[0], q[1], 2 * s, 1.5 * s, 0, 0, TAU);
            c.fill();
          }
      }
      // gli occhi: slavati, le palpebre pesanti
      for (const d of [lon, -lon]) {
        const a = 0.72;
        const R = 12.5;
        if (gz([0, 0, 1]) > 0 && gz([d * Math.sin(a), 0, Math.cos(a)]) < 0.3) continue; // di taglio resterebbe una scheggia
        occhio(pn, H, [d * 24, -9, 27], [Math.cos(a) * R, 0, -d * Math.sin(a) * R], [0, R, 1], { chiuso: Math.max(chiuso, giovane ? 0.14 : 0.24, voltaOcchio(gz, d, a)), gx, gy, iride: giovane ? "#cdb878" : "#c3d0ba", iride2: giovane ? "#7c6a34" : "#7d9080", pup, pelle: K.scura, ink: "#2a211d", w: w * 0.95, felice, sotto: 0.12 + felice * 0.3, irr: 0.9 });
        if (gz([d * 0.7, 0, 0.7]) > 0.1) tratto(c, [[d * 15, 6, 41], [d * 26, 9, 33], [d * 36, 4, 20]].map(pro), w * 0.9, "rgba(66,56,50,.7)");
      }
    },
  });
  pezzi.sort((a, b) => a.z - b.z);
  for (const p of pezzi) p.fai();
}

export const pupazzo: Pupazzo<PosaCustode> = { id: "custode", scala: 1.75, disegna: custode };
