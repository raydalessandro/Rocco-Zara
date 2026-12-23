// cartoni/cel/cast/rocco/index.ts — Rocco, tutto volumi: gira la testa, abbassa le orecchie, respira.
//
// È il pupazzo della prova, portato qui com'era. Da correggere sulla scheda
// (saga/bible/rocco.md, «Morfologia di reference»): i colori sulle ancore, il corno.
// Vale l'eccezione dei cartoni sugli occhi grandi (docs/STILE_CARTONI.md).

import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, curva, dado, ondeggia, palla, terna } from "../../motore/numeri";
import type { PosaRocco } from "./posa";

const RO = { base: "#a08f82", chiaro: "#b9a898", scuro: "#8b7a70", ink: "#3a2822", corno: "#dcc6a2", dentro: "#c79a8a" };

function rocco(pn: Penna, { x, y, s, t }: Posto, posa: PosaRocco): void {
  const { c, w: ow } = pn;
  const {
    yaw = -0.85,
    testaYaw = yaw + 0.12,
    testaPitch = 0.12,
    testaRoll = 0,
    chiuso = 0,
    gx = 0,
    gy = 0,
    bocca = 0,
    sorriso = 0.3,
    orecchie = [0, 0],
    pena = 0,
    resp = 0,
    passo = 0,
    collo = 0,
    pup = 0.5,
    felice = 0,
    zampaAlta = 0,
    avanti = 0,
  } = posa;
  const B = terna([x, y - 262 * s, 0], { yaw, s });
  const b = (x: number, y: number, z: number, r: number) => palla(B, [x, y, z], r);
  const gr = 1 + resp * 0.012;
  const gamba = (x: number, z: number, alza: number, av: number, modo: "piena" | "lontana" | "inchiostro") => {
    // zampe «una taglia in più»
    const F = new Forma(),
      y0 = 262 - alza;
    const top = b(x * 0.92, 70, z, 66),
      a = b(x, 70, z, 66),
      g = b(x * 1.04, 150 - alza * 0.3, z + av * 0.4 + 8, 51),
      k = b(x * 1.04, 205 - alza * 0.8, z + av * 0.8, 50),
      pi = b(x * 1.05, y0 - 34, z + av + 12, 59),
      pp = b(x * 1.05, y0 - 26, z + av + 38, 50);
    F.arto([a, g, k]).gusci([k, pi]).gusci([pi, pp]);
    if (modo === "inchiostro") {
      c.save();
      c.lineJoin = "round";
      c.strokeStyle = RO.ink;
      c.lineWidth = ow * 2;
      c.stroke(F.p);
      c.restore();
      return;
    }
    pezzo(pn, F, {
      base: modo === "lontana" ? RO.scuro : RO.base,
      luce: [13 * s, -9 * s],
      ink: RO.ink,
      w: ow,
      sfuma: [top[0], top[1] - 10 * s, top[0], top[1] + 62 * s],
      deco: (c) => {
        // le tre unghie
        for (const dx of [-34, 0, 34]) {
          const q = B.pro([x * 1.05 + dx, y0 - 14, z + av + 80 - Math.abs(dx) * 0.5]),
            n = B.gira([dx * 0.02, 0, 1]);
          if (n[2] < -0.1) continue;
          c.beginPath();
          c.ellipse(q[0], q[1], 17 * s * Math.max(0.45, n[2] + 0.15), 16 * s, 0, 0, TAU);
          c.fillStyle = "#d9c8b2";
          c.fill();
          c.strokeStyle = RO.ink;
          c.lineWidth = ow * 0.55;
          c.stroke();
        }
        for (const yy of [176, 190]) {
          tratto(
            c,
            [
              B.pro([x - 40, yy - alza * 0.6, z + av * 0.6 + 30]),
              B.pro([x, yy + 8 - alza * 0.6, z + av * 0.6 + 52]),
              B.pro([x + 42, yy - 1 - alza * 0.6, z + av * 0.6 + 28]),
            ],
            ow * 0.7,
            "rgba(70,48,44,.5)",
          );
        }
      },
    });
  };
  const passi = [Math.max(0, Math.sin(passo)) * 34 + zampaAlta * 52, Math.max(0, Math.sin(passo + Math.PI)) * 34];
  const av = [-Math.cos(passo) * 26 * (passo ? 1 : 0) + avanti, Math.cos(passo) * 26 * (passo ? 1 : 0)];
  const lato = yaw < 0 ? 1 : -1; // il fianco che si vede
  // coda
  const cod = [
    [0, -60, -262],
    [lato * 14, -20, -300],
    [lato * 20 + ondeggia(t, 3) * 18, 45, -312],
    [lato * 26 + ondeggia(t, 4) * 26, 86, -306],
  ].map((p) => B.pro(p));
  const FC = new Forma().catena(
    [
      [...cod[0], 13 * s],
      [...cod[1], 10 * s],
      [...cod[2], 7 * s],
    ].map((q) => [q[0], q[1], q[q.length - 1]]),
  );
  pezzo(pn, FC, { base: RO.base, w: ow, ink: RO.ink, luce: [4 * s, -4 * s] });
  tratto(c, [cod[2], cod[3], [cod[3][0] - 4 * s, cod[3][1] + 26 * s]], 20 * s, RO.ink, [0.4, 0]);
  gamba(-lato * 62, -172, passi[1], av[1], "lontana");
  gamba(-lato * 66, 62, 0, 0, "lontana");
  gamba(lato * 62, -160, 0, 0, "inchiostro");
  gamba(lato * 66, 58, passi[0], av[0], "inchiostro");
  // tronco
  const T = new Forma();
  T.gusci([b(0, 6, 64, 112 * gr), b(0, 16, -60, 124 * gr)])
    .gusci([b(0, 16, -60, 124 * gr), b(0, 0, -168, 110)])
    .gusci([b(0, -22, 10, 112), b(0, -4, -90, 122), b(0, -14, 60, 108)]);
  const testaO = B.pro([0, -92 + collo * 0.6, 178]);
  T.gusci([b(0, -14, 54, 104), b(0, -58 + collo * 0.3, 122, 86)]).gusci([
    b(0, -58 + collo * 0.3, 122, 86),
    [testaO[0], testaO[1], 82 * s],
  ]);

  pezzo(pn, T, {
    base: RO.base,
    luce: [20 * s, -26 * s],
    ink: RO.ink,
    w: ow,
    deco: (c) => {
      // la pancia chiara e le pieghe della corazza morbida
      const p = [
        [lato * 60, 122, 30],
        [lato * 92, 104, -50],
        [lato * 64, 120, -140],
        [lato * 20, 170, -60],
      ].map((q) => B.pro(q));
      c.fillStyle = RO.chiaro;
      c.beginPath();
      curva(p, 8, true).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
      c.fill();
      const pg = (P: readonly P[], w = 1) =>
        tratto(
          c,
          P.map((q) => B.pro(q)),
          ow * 1.15 * w,
          "rgba(74,50,46,.72)",
        );
      pg([
        [lato * 20, -128, 70],
        [lato * 92, -60, 92],
        [lato * 108, 30, 66],
        [lato * 84, 84, 52],
      ]);
      pg(
        [
          [lato * 34, -120, 96],
          [lato * 92, -40, 124],
          [lato * 92, 20, 118],
        ],
        0.8,
      );
      pg(
        [
          [lato * 66, -88, -150],
          [lato * 108, -10, -146],
          [lato * 104, 64, -128],
        ],
        0.9,
      );
      pg(
        [
          [lato * 96, 58, 30],
          [lato * 112, 78, -10],
          [lato * 100, 96, -50],
        ],
        0.6,
      );
      const r = dado(5);
      c.fillStyle = "rgba(74,50,46,.16)";
      for (let i = 0; i < 34; i++) {
        const a = r() * 1.5 - 0.75,
          z = 60 - r() * 250,
          q = B.pro([lato * 118 * Math.cos(a), 118 * Math.sin(a) * 0.9, z]);
        c.beginPath();
        c.ellipse(q[0], q[1], (2 + r() * 4) * s, (1.6 + r() * 3) * s, 0, 0, TAU);
        c.fill();
      }
    },
  });
  gamba(lato * 66, 58, passi[0], av[0], "piena");
  gamba(lato * 62, -160, 0, 0, "piena");
  // ---- testa
  const H = terna([testaO[0], testaO[1] - 18 * s, testaO[2]], { yaw: testaYaw, pitch: testaPitch, roll: testaRoll, s: s * 1.06 });
  const h = (x: number, y: number, z: number, r: number) => palla(H, [x, y, z], r);
  const orecchio = (d: number, gi: number) => {
    const base = [d * 62, -72, -16],
      ap = d * (0.62 + gi * 0.75),
      A = (u: number, v: number, q = 0) => [
        base[0] + Math.sin(ap) * v * 1 + Math.cos(ap) * u,
        base[1] - Math.cos(ap) * v + Math.sin(ap) * u,
        base[2] - 10 * gi + q - Math.abs(u) * 0.35 - v * 0.1,
      ];
    const f = (k: number, q: number) =>
      curva(
        [
          [-15, -8],
          [-30, 34],
          [-40, 76],
          [-24, 112],
          [4, 120],
          [30, 100],
          [38, 62],
          [24, 22],
          [13, -8],
        ].map(([u, v]) => H.pro(A(u * k * d * -1, (v - 50) * k + 50, q))),
        6,
        true,
      );
    const F = new Forma().poli(f(1, 0));
    pezzo(pn, F, {
      base: RO.base,
      luce: [8 * s, -8 * s],
      w: ow,
      ink: RO.ink,
      deco: (c) => {
        const n = H.gira([0, 0, 1]);
        if (n[2] > -0.2) {
          const G = new Path2D();
          f(0.72, 4).forEach((q, i) => (i ? G.lineTo(q[0], q[1]) : G.moveTo(q[0], q[1])));
          c.fillStyle = RO.dentro;
          c.fill(G);
          c.save();
          c.clip(G);
          c.translate(-9 * s * d, 12 * s);
          c.fillStyle = "rgba(150,95,90,.42)";
          c.translate(18 * s * d, -22 * s);
          c.globalCompositeOperation = "multiply";
          c.fill(G);
          c.restore();
        }
      },
    });
    // setole
    const P = f(1.0, 0);
    for (let i = 14; i < 34; i += 3) {
      const q = P[i],
        m = H.pro(A(0, 55));
      const dx = q[0] - m[0],
        dy = q[1] - m[1],
        l = Math.hypot(dx, dy);
      tratto(
        c,
        [q, [q[0] + (dx / l) * 6 * s, q[1] + (dy / l) * 6 * s], [q[0] + (dx / l) * 10 * s + 2 * s, q[1] + (dy / l) * 10 * s]],
        ow * 0.8,
        RO.ink,
        [1, 0],
      );
    }
  };
  const lontano = testaYaw < 0 ? -1 : 1; // orecchio più lontano prima
  orecchio(lontano, lontano < 0 ? orecchie[0] : orecchie[1]);
  const pelleOmbra = "rgb(196,164,170)";
  const K = new Forma();
  const mas = bocca * 20;
  if (bocca > 0.05) {
    const J = new Forma().gusci([h(0, 86 + mas, 92, 50), h(0, 70, 40, 58)]);
    pezzo(pn, J, { base: RO.scuro, w: ow, ink: RO.ink, luce: [8 * s, -6 * s] });
  }
  K.gusci([h(-10, -8, 0, 100), h(10, -8, 0, 100), h(-44, 40, 34, 64), h(44, 40, 34, 64)]).gusci([
    h(-40, 34, 36, 64),
    h(40, 34, 36, 64),
    h(-24, 58, 104, 52),
    h(24, 58, 104, 52),
    h(0, 22, 96, 52),
  ]);
  const disBocca = () => {
    const sm = sorriso;
    const M = [
      [-62, 78 - sm * 14, 92],
      [-40, 92 + sm * 3, 122],
      [-14, 96 + sm * 2, 146],
      [14, 96 + sm * 2, 146],
      [40, 92 + sm * 3, 122],
      [62, 78 - sm * 14, 92],
    ];
    if (bocca > 0.05) {
      const up = curva(M.map((q) => H.pro(q))),
        lo = curva(
          [
            [52, 84, 96],
            [34, 100 + mas * 1.1, 118],
            [0, 108 + mas * 1.3, 136],
            [-34, 100 + mas * 1.1, 118],
            [-52, 84, 96],
          ].map((q) => H.pro(q)),
        );
      const f = new Path2D();
      up.concat(lo).forEach((q, i) => (i ? f.lineTo(q[0], q[1]) : f.moveTo(q[0], q[1])));
      f.closePath();
      c.fillStyle = "#6b2f30";
      c.fill(f);
      c.save();
      c.clip(f);
      const l = H.pro([0, 122 + mas * 0.8, 110]);
      c.fillStyle = "#d9807a";
      c.beginPath();
      c.ellipse(l[0], l[1], 38 * s, 22 * s, 0, 0, TAU);
      c.fill();
      c.restore();
      c.strokeStyle = RO.ink;
      c.lineWidth = ow * 0.9;
      c.stroke(f);
    }
    const V = M.filter((q) => H.gira([q[0], 0, q[2] - 62])[2] > -6);
    tratto(
      c,
      V.map((q) => H.pro(q)),
      ow * 1.7,
      RO.ink,
      [0.1, 0.1],
    );
    for (const d of [-1, 1]) {
      const n = H.gira([d, 0, 0.3]);
      if (n[2] < 0.25) continue;
      tratto(
        c,
        [
          [d * 60, 68 - sm * 14, 88],
          [d * 68, 78 - sm * 14, 86],
          [d * 66, 88 - sm * 13, 88],
        ].map((q) => H.pro(q)),
        ow * 1.1,
        "rgba(58,40,34,.8)",
      );
    }
  };
  pezzo(pn, K, {
    base: RO.base,
    luce: [17 * s, -20 * s],
    w: ow,
    ink: RO.ink,
    ombra: pelleOmbra,
    deco: (c) => {
      // muso più chiaro, guance rosse, pieghe
      const m = H.pro([0, 74, 120]);
      const g = c.createRadialGradient(m[0], m[1], 10 * s, m[0], m[1], 78 * s);
      g.addColorStop(0, RO.chiaro);
      g.addColorStop(0.7, RO.chiaro + "88");
      g.addColorStop(1, RO.chiaro + "00");
      c.fillStyle = g;
      c.fillRect(m[0] - 90 * s, m[1] - 90 * s, 180 * s, 180 * s);
      for (const d of [-1, 1]) {
        const q = H.pro([d * 74, 40, 66]),
          n = H.gira([d * 0.75, 0, 0.65]);
        if (n[2] < 0.1) continue;
        const r = 36 * s;
        const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
        g.addColorStop(0, "rgba(222,112,84,.5)");
        g.addColorStop(1, "rgba(222,112,84,0)");
        c.fillStyle = g;
        c.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r);
      }
      for (const d of [-1, 1]) {
        const n = H.gira([d * 0.7, 0, 0.7]);
        if (n[2] < 0.1) continue;
        const l = (P: readonly P[], k: number) =>
          tratto(
            c,
            P.map((q) => H.pro(q)),
            ow * k,
            "rgba(74,50,46,.55)",
          );
        l(
          [
            [d * 56, 32, 92],
            [d * 74, 34, 72],
            [d * 88, 24, 48],
          ],
          0.9,
        );
        l(
          [
            [d * 98, -20, 16],
            [d * 106, 20, 10],
            [d * 92, 58, 14],
          ],
          0.9,
        );
      }
      tratto(
        c,
        [
          [-26, -58, 82],
          [0, -54, 90],
          [26, -58, 82],
        ].map((q) => H.pro(q)),
        ow * 0.8,
        "rgba(74,50,46,.45)",
      );
    },
  });
  // narici
  for (const d of [-1, 1]) {
    const n = H.gira([d * 0.5, -0.1, 0.85]);
    if (n[2] < 0.05) continue;
    const q = H.pro([d * 27, 52, 150]);
    c.fillStyle = RO.ink;
    c.beginPath();
    c.ellipse(q[0], q[1], 8.5 * s * Math.max(0.4, n[2]), 6 * s, d * -0.5 + testaRoll, 0, TAU);
    c.fill();
  }
  disBocca();
  // occhi e sopracciglia
  for (const d of testaYaw < 0 ? [-1, 1] : [1, -1]) {
    const t = 0.72,
      u = [Math.cos(t) * 26, 0, -d * Math.sin(t) * 26];
    occhio(pn, H, [d * 68, -6, 75], u, [0, 29, 4], {
      chiuso,
      gx,
      gy,
      iride: "#b0703a",
      iride2: "#4a2a18",
      pelle: RO.base,
      ink: "#2a1a16",
      w: ow,
      pup,
      felice,
      ciglia: 1,
      irr: 0.93,
      sotto: felice * 0.5,
    });
    const n = H.gira([d * 0.7, -0.3, 0.6]);
    if (n[2] > 0.05)
      tratto(
        c,
        [
          [d * 42, -52 - pena * 16, 86],
          [d * 64, -58 - (1 - pena) * 4, 72],
          [d * 88, -46 + pena * 8, 48],
        ].map((q) => H.pro(q)),
        ow * 2.2,
        RO.ink,
        [0.2, 0],
      );
  }
  // il corno storto: una virgola che pende verso la SUA sinistra; dietro solo un bozzo
  const bz = new Forma().gusci([h(0, -20, 104, 17), h(2, -34, 108, 8)]);
  pezzo(pn, bz, { base: RO.corno, w: ow, ink: RO.ink, luce: [4 * s, -5 * s] });
  const C = new Forma().arto([
    h(0, 16, 138, 27),
    h(5, -8, 150, 23),
    h(15, -32, 162, 17.5),
    h(29, -55, 170, 11),
    h(43, -76, 172, 3),
  ]);
  pezzo(pn, C, {
    base: RO.corno,
    w: ow,
    ink: RO.ink,
    luce: [8 * s, -4 * s],
    ombra: "rgb(190,150,140)",
    deco: (c) => {
      for (const [y, x, z, r] of [
        [10, 1, 140, 26],
        [0, 3, 146, 24],
        [-14, 8, 154, 20],
      ])
        tratto(
          c,
          [
            [x - r, y - 2, z + 4],
            [x, y + 7, z + 22],
            [x + r, y - 2, z + 4],
          ].map((q) => H.pro(q)),
          ow * 0.8,
          "rgba(120,80,50,.6)",
        );
    },
  });
  orecchio(-lontano, lontano < 0 ? orecchie[1] : orecchie[0]);
}

export const pupazzo: Pupazzo<PosaRocco> = { id: "rocco", scala: 1.65, disegna: rocco };
