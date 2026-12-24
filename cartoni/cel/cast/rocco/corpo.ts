// cartoni/cel/cast/rocco/corpo.ts — tronco, zampe, coda, gocce. Tutto volumi: gira a qualunque angolo.
import type { Penna } from "../../motore/contratti";
import { Forma, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, clamp, dado, lerp, liscio, ondeggia, palla } from "../../motore/numeri";
import { affiora } from "../../motore/passaggio";
import { type Colori, INK, OMBRA, PIEGA } from "./colori";
import type { Osso, Scheletro } from "./scheletro";
import { tra3 } from "./scheletro";

export type Modo = "piena" | "lontana" | "inchiostro" | "contorno";

// ------------------------------------------------------------------- zampe --
/** Una zampa «una taglia in più»: colonna, polso largo, piede a tre dita. */
export function zampa(pn: Penna, S: Scheletro, o: Osso, C: Colori, modo: Modo): void {
  const { c, w } = pn;
  const T = S.terra;
  const b = (p: P, r: number) => palla(T, p, r);
  const largo = 1 + o.peso * 0.06;
  const F = new Forma();
  const cima = b(o.spalla, o.davanti ? 64 : 70);
  const caviglia = b(o.caviglia, 47);
  F.arto([cima, b(o.ginocchio, o.davanti ? 52 : 50), caviglia]);
  const suola = b(o.piede([0, -48, 4]), 57 * largo);
  F.gusci([caviglia, suola]);
  const dita = [-36, 0, 36].map((dx) => ({ dx, p: [dx, -29, 48 - Math.abs(dx) * 0.42] }));
  for (const d of dita) F.gusci([suola, b(o.piede(d.p), 30 * largo)]);
  if (modo === "inchiostro" || modo === "contorno") {
    c.save();
    c.lineJoin = "round";
    c.strokeStyle = INK;
    c.lineWidth = w * 2;
    c.stroke(F.p);
    // mentre la zampa passa di qua è un velo: i giri dell'inchiostro dentro la sagoma si vedrebbero come una rete
    if (modo === "contorno") {
      c.globalCompositeOperation = "destination-out";
      c.fill(F.p);
    }
    c.restore();
    return;
  }
  const s = T.s;
  const su = o.davanti ? 0 : S.siede;
  // la zampa nasce dalla spalla nel verso in cui va: in giù quando poggia, in avanti quando è alzata
  const g0 = b(o.ginocchio, 1);
  const lunga = Math.hypot(g0[0] - cima[0], g0[1] - cima[1]) || 1;
  const alzata = o.davanti ? clamp((Math.abs(g0[0] - cima[0]) / lunga - 0.6) / 0.25) * clamp(lunga / (30 * s)) : 0;
  pezzo(pn, F, {
    base: modo === "lontana" ? C.lontana : C.base,
    ombra: OMBRA,
    luce: [13 * s, -9 * s],
    ink: INK,
    w,
    // da seduto la coscia si legge: il contorno le gira anche sopra
    sfuma: alzata > 0
      ? [cima[0], cima[1] - 6 * (1 - alzata) * s, lerp(cima[0], g0[0], alzata), lerp(cima[1] + 66 * s, g0[1], alzata)]
      : [cima[0], cima[1] - (6 + (modo === "lontana" ? 170 : 52) * su) * s, cima[0], cima[1] + (66 - (modo === "lontana" ? 140 : 66) * su) * s],
    deco: (c) => {
      // l'unghia sta sulla punta del dito e gira con lui
      for (const { dx, p } of [...dita].sort((a, d) => T.pro(o.piede(a.p))[2] - T.pro(o.piede(d.p))[2])) {
        const n0 = o.piede([0, 0, 0]);
        const n1 = o.piede([dx * 0.012, 0.05, 1]);
        const n = T.gira([n1[0] - n0[0], n1[1] - n0[1], n1[2] - n0[2]]);
        const k = clamp((n[2] + 0.12) / 0.75);
        const f = affiora(k, 0, 0.35);
        if (f <= 0) continue;
        const q = T.pro(o.piede([p[0] * 1.06, p[1] + 5, p[2] + 25]));
        c.beginPath();
        c.ellipse(q[0], q[1], 16 * q[3] * Math.max(0.3, k) * f, 16.5 * q[3] * lerp(0.6, 1, f), 0, 0, TAU);
        c.fillStyle = C.unghia;
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = w * 0.6 * f;
        c.stroke();
      }
      C.addosso?.(c);
      // le pieghe al polso, di traverso alla zampa
      const g = T.pro(o.ginocchio);
      const a = T.pro(o.caviglia);
      const l = Math.hypot(a[0] - g[0], a[1] - g[1]) || 1;
      const ux = (a[0] - g[0]) / l;
      const uy = (a[1] - g[1]) / l;
      for (const [u, k] of [
        [0.52, 0.72],
        [0.78, 0.8],
      ]) {
        const m = [lerp(g[0], a[0], u), lerp(g[1], a[1], u)];
        const r = 48 * s * k;
        tratto(
          c,
          [-1, -0.3, 0.4, 1].map((v) => [m[0] - uy * r * v + ux * 9 * s * (1 - v * v), m[1] + ux * r * v + uy * 9 * s * (1 - v * v)]),
          w * 0.8,
          PIEGA,
        );
      }
    },
  });
}

// ------------------------------------------------------------------ tronco --
/** La botte: centro e raggio lungo la schiena. */
const BOTTE = [
  { z: 72, y: -248, r: 108 },
  { z: -60, y: -236, r: 121 },
  { z: -146, y: -250, r: 111 },
];
/** Quanto la botte è più larga che alta, per parte. */
const LARGO = 13;
function sezione(z: number): { y: number; r: number } {
  const [a, b, c] = BOTTE;
  const [p, q] = z > b.z ? [b, a] : [c, b];
  const u = clamp((z - p.z) / (q.z - p.z));
  return { y: lerp(p.y, q.y, u), r: lerp(p.r, q.r, u) };
}

export function tronco(pn: Penna, S: Scheletro, C: Colori, resp: number, bagnato: number): void {
  const { w } = pn;
  const B = S.corpo;
  const s = B.s;
  const gr = 1 + resp * 0.012;
  const b = (x: number, y: number, z: number, r: number) => palla(B, [x, y, z], r);
  // un filo più largo che alto
  const [petto, pancia, groppa] = BOTTE.map((q) => [-LARGO, LARGO].map((x) => b(x, q.y, q.z, q.r * gr)));
  const F = new Forma().gusci([...petto, ...pancia]).gusci([...pancia, ...groppa]);
  // la linea della schiena: garrese alto, sella appena, groppa tonda
  F.arto([b(0, -300, 52, 78), b(0, -286, -40, 80), b(0, -292, -128, 74)], 4);
  const nuca = b(0, -290, 78, 88);
  const collo = palla(S.terra, S.collo, 84);
  F.gusci([...petto, nuca]).gusci([nuca, collo]);
  // il collo arriva fin sotto il cranio quando la testa è dalla nostra parte, e si ritira mentre passa di là
  if (S.testaDavanti > 0) F.gusci([collo, palla(S.terra, tra3(S.collo, S.cranio, S.testaDavanti), lerp(84, 76, S.testaDavanti))]);

  pezzo(pn, F, {
    base: C.base,
    ombra: OMBRA,
    luce: [20 * s, -26 * s],
    ink: INK,
    w,
    deco: (c) => {
      const pelle = (z: number, a: number, k = 1) => {
        const q = sezione(z);
        return [Math.cos(a) * (q.r + LARGO) * k, q.y + Math.sin(a) * q.r * k, z];
      };
      const vista = (z: number, a: number) => B.gira([Math.cos(a), Math.sin(a), z > 60 ? 0.35 : z < -140 ? -0.35 : 0])[2];
      // il ventre più chiaro: un manto di tessere, solo quelle che guardano verso di noi
      const V = new Path2D();
      for (let z = 96; z > -170; z -= 14)
        for (let a = 0.72; a < Math.PI - 0.72; a += 0.16) {
          if (vista(z - 7, a + 0.08) < -0.1) continue;
          [pelle(z, a), pelle(z, a + 0.165), pelle(z - 14.5, a + 0.165), pelle(z - 14.5, a)].forEach((p, i) => {
            const q = B.pro(p);
            if (i) V.lineTo(q[0], q[1]);
            else V.moveTo(q[0], q[1]);
          });
          V.closePath();
        }
      c.fillStyle = C.chiaro;
      c.globalAlpha = 1 - S.siede;
      c.fill(V);
      c.globalAlpha = 1;
      C.addosso?.(c);
      // le pieghe della corazza morbida: dietro la spalla, davanti all'anca, al collo
      const piega = (punti: { p: number[]; v: number }[], k: number) => {
        let tr: number[][] = [];
        let alto = 0;
        const via = () => {
          // la piega si assottiglia mentre gira via: mai un pezzo in meno di colpo
          if (tr.length > 1) tratto(c, tr, w * k * affiora(alto, 0.06, 0.4), PIEGA, [0.2, 0.1]);
          tr = [];
          alto = 0;
        };
        punti.forEach(({ p, v }, i) => {
          const q = punti[i - 1];
          // il punto esatto dove la pelle gira, fra un campione e l'altro
          const orlo = q && q.v > 0.06 !== v > 0.06 ? (0.06 - q.v) / (v - q.v) : -1;
          if (orlo >= 0) tr.push(q.p.map((a, j) => lerp(a, p[j], orlo)));
          if (v > 0.06) {
            tr.push(p);
            alto = Math.max(alto, v);
          } else via();
        });
        via();
      };
      const anello = (z0: number, curvo: number, a0: number, a1: number, k: number) => {
        for (const d of [-1, 1])
          piega(
            Array.from({ length: 13 }, (_, i) => {
              const u = lerp(a0, a1, i / 12);
              const a = d > 0 ? u : Math.PI - u;
              const z = z0 + curvo * Math.cos(u * 1.1);
              return { p: B.pro(pelle(z, a, 1.01)), v: vista(z, a) };
            }),
            k,
          );
      };
      anello(6, 20, -1.25, 0.5, 1.5);
      anello(-98, -20, -1.3, 0.55, 1.5);
      const A = B.terra([0, -290, 84]);
      const asse = [0, 1, 2].map((i) => S.collo[i] - A[i]);
      const la = Math.hypot(...asse) || 1;
      const n = asse.map((q) => q / la);
      const alto = [0, -n[2], n[1]]; // di traverso al collo, verso la nuca
      for (const [u, r, k] of [
        [0.1, 101, 1.5],
        [0.72, 92, 1.3],
      ])
        for (const d of [-1, 1])
          piega(
            Array.from({ length: 12 }, (_, i) => {
              const a = lerp(1.15, -0.45, i / 11);
              const dir = [d * Math.cos(a), alto[1] * Math.sin(a), alto[2] * Math.sin(a)];
              const m = tra3(A, S.collo, u);
              return { p: S.terra.pro([0, 1, 2].map((j) => m[j] + dir[j] * r)), v: S.terra.gira(dir)[2] };
            }),
            k,
          );
      // la grana: crateri fini, più fitti su spalle e groppa
      const r = dado(5);
      for (let i = 0; i < 92; i++) {
        const z = 70 - r() * 225;
        const a = -Math.PI / 2 + (r() - 0.5) * 3.4;
        const raggio = 1.8 + r() * 3.4;
        const v = vista(z, a);
        const f = affiora(v, 0.1, 0.45);
        if (f <= 0) continue;
        const q = B.pro(pelle(z, a));
        c.fillStyle = `rgba(52,42,36,${0.2 * f})`;
        c.beginPath();
        c.ellipse(q[0], q[1], raggio * q[3] * Math.max(0.5, v), raggio * 0.8 * q[3], 0, 0, TAU);
        c.fill();
      }
      if (bagnato > 0) {
        // il lucido dell'acqua corre dove la schiena guarda il cielo
        const L = B.gira([1, 0, 0])[0] * pn.luce.lato > 0 ? 1 : -1;
        for (const [a, da, a1, k] of [
          [-1.12, 44, -140, 7],
          [-0.78, 14, -52, 4],
        ])
          for (const d of [-1, 1]) {
            const ang = d > 0 ? a : Math.PI - a;
            if (vista(-40, ang) < 0.05) continue;
            // a chiazze, non una riga sola: se no sembra un vetro appoggiato sulla schiena
            const r = dado(61 + k * 2 + d);
            for (let z = da; z > a1; ) {
              const l = 9 + r() * 26;
              const giu = (r() - 0.5) * 0.2;
              const P = Array.from({ length: 4 }, (_, i) => B.pro(pelle(z - (l * i) / 3, ang + giu, 0.97)));
              tratto(c, P, k * s * (0.7 + r() * 0.6), `rgba(232,240,250,${(0.2 + 0.18 * r()) * bagnato * (d === L ? 1 : 0.6)})`);
              z -= l + 6 + r() * 20;
            }
          }
      }
    },
  });
}

/** La coda: corda sottile col ciuffo, che scaccia piano. */
export function coda(pn: Penna, S: Scheletro, C: Colori, t: number, vento: number): void {
  const { c, w } = pn;
  const B = S.corpo;
  const s = B.s;
  const a = ondeggia(t * 0.8, 3) * 16;
  const e = ondeggia(t * 0.8 - 0.4, 3) * 34;
  const soffio = vento * (1 + 0.25 * ondeggia(t * 2.4, 8));
  const P = [
    [0, -318, -224],
    [a * 0.2, -290, -262],
    [a, -236, -278],
    [e, -186, -274],
  ].map((p, i) => {
    // da seduto la coda si posa di fianco: sotto terra non va
    const g = B.terra([p[0] + S.siede * i * i * 13, p[1], p[2] + S.siede * i * 14]);
    const q = S.terra.pro([g[0], Math.min(g[1], -12), g[2]]);
    return [q[0] + soffio * i * i * 7 * s, q[1] - Math.abs(soffio) * i * i * 3.4 * s];
  });
  pezzo(pn, new Forma().arto(P.map((q, i) => [q[0], q[1], [15, 11, 8, 6.5][i] * s])), { base: C.base, ombra: OMBRA, w, ink: INK, luce: [4 * s, -4 * s], sfuma: [P[0][0], P[0][1] - 4 * s, P[1][0], P[1][1]], deco: C.addosso });
  const [m, f] = [P[2], P[3]];
  const l = Math.hypot(f[0] - m[0], f[1] - m[1]) || 1;
  const d = [(f[0] - m[0]) / l, (f[1] - m[1]) / l];
  for (const k of [-0.3, 0.3, 0])
    tratto(
      c,
      [
        [f[0] - d[0] * 12 * s, f[1] - d[1] * 12 * s],
        [f[0] + (d[0] * 14 - d[1] * k * 26) * s, f[1] + (d[1] * 14 + d[0] * k * 26) * s],
        [f[0] + (d[0] * 40 - d[1] * k * 22 + soffio * 10) * s, f[1] + (d[1] * 40 + d[0] * k * 22) * s],
      ],
      17 * s,
      INK,
      [0.7, 0],
    );
}

/** L'acqua che gli cola di dosso: gocce che si gonfiano, si staccano e cadono. */
export function gocce(pn: Penna, S: Scheletro, t: number, bagnato: number): void {
  if (bagnato <= 0) return;
  const { c, w } = pn;
  const r = dado(41);
  const da = [
    ...[60, 10, -50, -100].map((z) => S.corpo.pro([0, sezione(z).y + sezione(z).r - 4, z])),
    S.testa.pro([0, 108, 120]),
    S.testa.pro([26, 100, 110]),
    ...S.ossa.filter((o) => o.vicina > 0).map((o) => S.terra.pro([o.ginocchio[0] + o.lato * 40, o.ginocchio[1] + 10, o.ginocchio[2]])),
  ];
  const suolo = S.terra.pro([0, 0, 0])[1];
  for (const q of da) {
    const giro = 1.1 + r() * 1.3;
    const u = ((t + r() * 9) / giro) % 1;
    const gonfia = clamp(u / 0.55);
    const cade = Math.max(0, u - 0.55) * giro;
    const y = q[1] + gonfia * 5 * q[3] + 1500 * cade * cade;
    if (y > suolo || bagnato < r()) continue;
    const k = (2.4 + r() * 1.6) * q[3] * liscio(gonfia);
    const lungo = 1.25 + Math.min(1.4, cade * 5);
    c.beginPath();
    c.moveTo(q[0], y - k * lungo * 2);
    c.quadraticCurveTo(q[0] + k * 1.2, y, q[0], y + k);
    c.quadraticCurveTo(q[0] - k * 1.2, y, q[0], y - k * lungo * 2);
    c.fillStyle = "#dfeaf2";
    c.fill();
    c.strokeStyle = "rgba(60,72,92,.7)";
    c.lineWidth = w * 0.4;
    c.stroke();
  }
}
