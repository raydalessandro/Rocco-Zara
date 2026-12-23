// cartoni/cel/cast/zara/index.ts — Zara seduta: strisce che stanno sulla pelle, pelo che si gonfia, coda che parla.
//
// È il pupazzo della prova, portato qui com'era. Da rifare sulla scheda
// (saga/bible/zara.md, «Morfologia di reference»): il segno a Y in fronte, le strisce
// asimmetriche, i colori sulle ancore; e, chiesto da Ray, il corpo e l'attacco delle zampe.

import type { Penna, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, curva, lerp, ondeggia, palla, type Terna, terna } from "../../motore/numeri";
import type { PosaZara } from "./posa";

const ZA = {
  base: "#e8963f",
  scuro: "#cf7a33",
  crema: "#fbeed2",
  striscia: "#3d241b",
  ink: "#3b2219",
  naso: "#d97c70",
  dentro: "#eeb79c",
};

function zara(pn: Penna, { x, y, s, t }: Posto, posa: PosaZara): void {
  const { c, w: ow } = pn;
  const {
    yaw = 0.62,
    testaYaw = 0.5,
    testaPitch = 0,
    testaRoll = 0,
    chiuso = 0,
    gx = 0,
    gy = 0,
    bocca = 0,
    sorriso = 0.2,
    orecchie = [0, 0],
    gonfia = 0,
    rabbia = 0,
    pup = 0.42,
    felice = 0,
    coda = 0,
    schiaccia = 0,
    sorpresa = 0,
    alza = 0,
  } = posa;
  const g = gonfia,
    sq = 1 - schiaccia * 0.08;
  const B = terna([x, y - 150 * s, 0], { yaw, s, sy: sq });
  const b = (x: number, y: number, z: number, r: number) => palla(B, [x, y, z], r);
  const lato = yaw > 0 ? -1 : 1;
  const stri = (c: CanvasRenderingContext2D, T: Terna, P: readonly P[], k = 9) =>
    tratto(
      c,
      P.map((q) => T.pro(q)),
      k * s,
      ZA.striscia,
      [0.25, 0],
    );
  // coda: dietro, poi gira davanti ai piedi
  const co = Math.sin(t * 1.6) * 0.5 + coda;
  const Q = curva(
    [
      [0, 112, -96],
      [lato * 80, 130, -110],
      [lato * 158, 124 - co * 8, -90],
      [lato * 214, 88 - co * 26, -60],
      [lato * 216 + co * 12, 34 - co * 40, -40],
    ].map((q) => B.pro(q)),
    7,
  );
  const FC = new Forma();
  FC.catena(Q.map((q, i) => [q[0], q[1], lerp(17, 14, i / Q.length) * s * (1 + g * 0.35)]));
  const codaDis = () =>
    pezzo(pn, FC, {
      base: ZA.base,
      w: ow,
      ink: ZA.ink,
      luce: [5 * s, -6 * s],
      deco: (c) => {
        const n = Q.length;
        for (let i = 3; i < n - 7; i += 4) {
          const q = Q[i],
            e = Q[i + 1];
          const dx = e[0] - q[0],
            dy = e[1] - q[1],
            l = Math.hypot(dx, dy);
          tratto(
            c,
            [
              [q[0] - (dy / l) * 22 * s, q[1] + (dx / l) * 22 * s],
              [q[0] + (dx / l) * 4 * s, q[1] + (dy / l) * 4 * s],
              [q[0] + (dy / l) * 22 * s, q[1] - (dx / l) * 22 * s],
            ],
            10 * s,
            ZA.striscia,
            [0.6, 0.6],
          );
        }
        c.fillStyle = ZA.striscia;
        const f = new Forma().catena(Q.slice(n - 7).map((q) => [q[0], q[1], 17 * s]));
        c.fill(f.p);
      },
    });
  codaDis();
  const coscia = (d: number, sc: boolean) => {
    const F = new Forma().gusci([b(d * 58, 82, -28, 54), b(d * 62, 108, 2, 46)]);
    const P = new Forma().gusci([b(d * 64, 132, 10, 24), b(d * 66, 133, 52, 25)]);
    pezzo(pn, P, {
      base: ZA.base,
      w: ow,
      ink: ZA.ink,
      luce: [5 * s, -7 * s],
      deco: (c) => {
        const q = B.pro([d * 66, 134, 74]);
        c.fillStyle = ZA.crema;
        c.beginPath();
        c.arc(q[0], q[1], 24 * s, 0, TAU);
        c.fill();
        dita(c, d * 66, 137, 76);
      },
    });
    pezzo(pn, F, {
      base: sc ? ZA.scuro : ZA.base,
      w: ow,
      ink: ZA.ink,
      luce: [12 * s, -13 * s],
      deco: (c) => {
        for (const [y, z, l] of [
          [52, -30, 40],
          [72, -14, 46],
          [94, -2, 42],
          [114, 8, 30],
        ])
          stri(
            c,
            B,
            [
              [d * 98, y - 12, z - l],
              [d * 112, y, z - 4],
              [d * 102, y + 4, z + l * 0.55],
            ],
            10,
          );
      },
    });
  };
  const dita = (c: CanvasRenderingContext2D, x: number, y: number, z: number) => {
    for (const k of [-8, 8]) {
      const a = B.pro([x + k, y - 10, z + 16]),
        e = B.pro([x + k, y + 8, z + 14]);
      tratto(c, [a, [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], e], ow * 0.9, ZA.ink, [0.4, 0.4]);
    }
  };
  coscia(-lato, true);
  const pet = 8 * g;
  // tronco
  const T = new Forma()
    .gusci([b(0, 72, -38, 78), b(0, 18, 8, 64 + pet)])
    .gusci([b(0, 18, 8, 64 + pet), b(0, -34, 16, 56 + pet * 1.2), b(0, -76 - g * 10, 18, 48 + g * 7)]);
  // pelo del collo che si rizza
  if (g > 0.02)
    for (let i = 0; i < 9; i++) {
      const a = -2.5 + i * 0.36,
        q = B.pro([Math.cos(a) * (54 + pet), -44 + i * 7, -6 + Math.sin(a) * (54 + pet)]),
        r = (26 + (i % 2) * 10) * g * s;
      const dx = i < 9 ? -1 : 1;
      T.gusci([
        [q[0], q[1], 14 * s],
        [q[0] - r * 1.1, q[1] - r * 0.55, 1.5 * s],
      ]);
    }
  pezzo(pn, T, {
    base: ZA.base,
    w: ow,
    ink: ZA.ink,
    luce: [14 * s, -14 * s],
    deco: (c) => {
      for (const d of [-1, 1])
        for (const [y, l, k] of [
          [-46, 30, 9],
          [-20, 38, 11],
          [8, 40, 11],
          [38, 44, 12],
          [70, 46, 12],
        ])
          stri(
            c,
            B,
            [
              [d * 30, y - 16, -60],
              [d * (66 + pet), y - 6, -20],
              [d * (66 + pet), y + 8, l - 8],
              [d * (56 + pet), y + 16, l + 8],
            ],
            k + (d > 0 ? 0 : 2),
          );
      const P = [
        [-34, -86, 46],
        [34, -86, 46],
        [46 + pet, -34, 62],
        [40 + pet, 20, 72 + pet],
        [26, 84, 66],
        [0, 110, 60],
        [-26, 84, 66],
        [-40 - pet, 20, 72 + pet],
        [-46 - pet, -34, 62],
      ].map((q) => B.pro(q));
      c.fillStyle = ZA.crema;
      c.beginPath();
      curva(P, 7, true).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
      c.fill();
      // ciuffi del petto
      for (const [x, y] of [
        [-14, -22],
        [10, -8],
        [-4, 16],
        [18, 24],
      ])
        tratto(
          c,
          [
            [x - 9, y, 78 + pet],
            [x - 2, y + 14, 80 + pet],
            [x + 8, y + 2, 79 + pet],
          ].map((q) => B.pro(q)),
          ow * 0.8,
          "rgba(150,100,60,.55)",
        );
    },
  });
  // la corda e l'involto di foglie
  const cord = [
    [-lato * 30, -72, 52],
    [0, -22, 70 + pet],
    [lato * 52, 34, 44 + pet],
    [lato * 76, 56, 0],
  ].map((q) => B.pro(q));
  tratto(c, cord, ow * 2.2, ZA.ink, [0.6, 0.6]);
  tratto(c, cord, ow * 1.2, "#c9a06a", [0.6, 0.6]);
  coscia(lato, false);
  const zampa = (d: number, al: number, solo = false) => {
    const F = new Forma(),
      a = b(d * 30, 10, 48, 30),
      k = b(d * 32, 78 - al * 20, 58 + al * 20, 23),
      p = b(d * 33, 126 - al * 58, 62 + al * 34, 23),
      pp = b(d * 33, 131 - al * 60, 82 + al * 40, 24);
    F.arto([a, k, p]).gusci([p, pp]);
    if (solo) {
      c.save();
      c.lineJoin = "round";
      c.strokeStyle = ZA.ink;
      c.lineWidth = ow * 2;
      c.stroke(F.p);
      c.restore();
      return;
    }
    pezzo(pn, F, {
      base: ZA.base,
      w: ow,
      ink: ZA.ink,
      luce: [7 * s, -6 * s],
      sfuma: [a[0], a[1] - 8 * s, a[0], a[1] + 46 * s],
      deco: (c) => {
        c.fillStyle = ZA.crema;
        const q = B.pro([d * 33, 140 - al * 58, 86 + al * 34]);
        c.beginPath();
        c.ellipse(q[0], q[1], 32 * s, 26 * s, 0, 0, TAU);
        c.fill();
        for (const y of [34, 56, 80])
          stri(
            c,
            B,
            [
              [d * 62, y - 6, 56],
              [d * 52, y + 2, 76],
              [d * 30, y + 6, 84],
            ],
            8,
          );
        if (al < 0.3) dita(c, d * 33, 132 - al * 58, 86);
      },
    });
  };
  zampa(-lato, 0, true);
  zampa(lato, alza, true);
  zampa(-lato, 0);
  zampa(lato, alza);
  // foglie dell'involto
  const fb = [lato * 84, 54, -6];
  const fo: [number, number, string][] = [
    [-0.5, 64, "#5f8f4e"],
    [0.1, 74, "#74a55c"],
    [0.6, 66, "#4f7d47"],
    [-1.0, 48, "#4f7d47"],
    [0.3, 56, "#86b56a"],
  ];
  fo.forEach(([a, l, col], i) => {
    const p = B.pro(fb),
      an = a + Math.PI * 0.58 + Math.sin(t * 1.3 + i) * 0.05,
      dx = Math.cos(an),
      dy = Math.sin(an),
      K = l * s;
    const f = new Forma().poli(
      curva(
        [
          [p[0] - dx * K * 0.25, p[1] - dy * K * 0.25],
          [p[0] + dx * K * 0.35 - dy * K * 0.24, p[1] + dy * K * 0.35 + dx * K * 0.24],
          [p[0] + dx * K, p[1] + dy * K],
          [p[0] + dx * K * 0.35 + dy * K * 0.24, p[1] + dy * K * 0.35 - dx * K * 0.24],
        ],
        7,
        true,
      ),
    );
    pezzo(pn, f, {
      base: col,
      w: ow * 0.8,
      ink: "#2b3a22",
      luce: [5 * s, -5 * s],
      deco: (c) =>
        tratto(
          c,
          [p, [p[0] + dx * K * 0.5, p[1] + dy * K * 0.5], [p[0] + dx * K * 0.92, p[1] + dy * K * 0.92]],
          ow * 0.8,
          "rgba(30,50,25,.6)",
          [0.6, 0],
        ),
    });
  });
  {
    const p = B.pro(fb);
    for (const k of [-1, 1])
      tratto(
        c,
        [
          [p[0] - 16 * s, p[1] - 12 * s + k * 4 * s],
          [p[0], p[1] - 6 * s + k * 4 * s],
          [p[0] + 17 * s, p[1] - 14 * s + k * 4 * s],
        ],
        ow * 1.7,
        "#a9804f",
        [0.5, 0.5],
      );
    tratto(
      c,
      [
        [p[0], p[1] - 8 * s],
        [p[0] - 8 * s, p[1] - 30 * s],
        [p[0] - 22 * s, p[1] - 26 * s],
      ],
      ow * 1.6,
      "#a9804f",
      [0.6, 0],
    );
    tratto(
      c,
      [
        [p[0], p[1] - 8 * s],
        [p[0] + 10 * s, p[1] - 32 * s],
        [p[0] + 22 * s, p[1] - 22 * s],
      ],
      ow * 1.6,
      "#a9804f",
      [0.6, 0],
    );
  }
  // ---- testa
  const no = B.pro([0, -138 - g * 16, 26]);
  const H = terna([no[0], no[1], no[2]], { yaw: testaYaw, pitch: testaPitch, roll: testaRoll, s: s * 0.94 });
  const h = (x: number, y: number, z: number, r: number) => palla(H, [x, y, z], r);
  const orec = (d: number, gi: number) => {
    const cx = d * 70,
      cy = -70 + gi * 26,
      cz = -6 - gi * 16,
      ap = d * (0.42 + gi * 0.85);
    const A = (u: number, v: number, q: number) => [
      cx + Math.sin(ap) * v + Math.cos(ap) * u,
      cy - Math.cos(ap) * v + Math.sin(ap) * u,
      cz + q - Math.abs(u) * 0.3,
    ];
    const f = (k: number, q: number) =>
      curva(
        [
          [-34, -18],
          [-38, 22],
          [-24, 50],
          [0, 58],
          [24, 50],
          [38, 22],
          [34, -18],
        ].map(([u, v]) => H.pro(A(u * k, (v - 14) * k + 14, q))),
        6,
        true,
      );
    pezzo(pn, new Forma().poli(f(1, 0)), {
      base: ZA.striscia,
      w: ow,
      ink: ZA.ink,
      luce: [6 * s, -6 * s],
      forza: 0,
      deco: (c) => {
        const P = (k: number, q: number, col: string) => {
          c.fillStyle = col;
          c.beginPath();
          f(k, q).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
          c.fill();
        };
        P(0.86, 2, ZA.base);
        P(0.68, 5, ZA.dentro);
        const a = H.pro(A(d * -20, -4, 8));
        for (let i = 0; i < 4; i++) {
          const e = H.pro(A(d * (-14 + i * 10), 26 - i * 5, 8));
          tratto(c, [H.pro(A(d * (-26 + i * 6), -12, 8)), [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], e], 8 * s, ZA.crema, [1, 0]);
        }
      },
    });
  };
  const lon = testaYaw < 0 ? -1 : 1;
  orec(lon, lon < 0 ? orecchie[0] : orecchie[1]);
  orec(-lon, lon < 0 ? orecchie[1] : orecchie[0]);
  const K = new Forma();
  if (bocca > 0.05) K.gusci([h(0, 62 + bocca * 20, 76, 27), h(0, 44, 50, 50)]);
  K.gusci([h(-14, -10, 0, 96), h(14, -10, 0, 96), h(-50, 32, 26, 60), h(50, 32, 26, 60), h(0, 40, 70, 48)]);
  // ciuffi delle guance
  for (const d of [-1, 1])
    for (const [x, y, z, l, an] of [
      [92, 20, 4, 30, 0.35],
      [88, 44, 8, 34, 0.7],
      [72, 66, 14, 30, 1.05],
    ]) {
      const k = 1 + g * 0.7,
        q = [d * x * 0.86, y, z],
        e = [d * (x * 0.86 + Math.cos(an) * l * k), y + Math.sin(an) * l * k, z - 6];
      K.gusci([h(q[0], q[1], q[2], 17), h(e[0], e[1], e[2], 1.6)]);
    }
  // ciuffo in fronte
  for (const [x, l] of [
    [-9, 7],
    [3, 13],
    [13, 6],
  ])
    K.gusci([h(x, -96, 14, 10), h(x * 1.7, -104 - l * (1 + g * 0.5), 10, 1.5)]);
  const cr = (P: readonly P[]) => {
    c.fillStyle = ZA.crema;
    c.beginPath();
    curva(
      P.map((q) => H.pro(q)),
      7,
      true,
    ).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.fill();
  };
  pezzo(pn, K, {
    base: ZA.base,
    w: ow,
    ink: ZA.ink,
    luce: [15 * s, -15 * s],
    ombra: "rgb(206,158,152)",
    deco: (c) => {
      cr([
        [-40, 24, 92],
        [-16, 18, 108],
        [16, 18, 108],
        [40, 24, 92],
        [62, 46, 74],
        [104, 40, 10],
        [118, 90, 0],
        [60, 112, 50],
        [0, 120, 80],
        [-60, 112, 50],
        [-118, 90, 0],
        [-104, 40, 10],
        [-62, 46, 74],
      ]);
      for (const d of [-1, 1]) {
        cr([
          [d * 22, -38, 94],
          [d * 42, -50, 84],
          [d * 62, -40, 70],
          [d * 46, -28, 84],
        ]);
        const q = H.pro([d * 66, 32, 66]),
          n = H.gira([d * 0.75, 0, 0.66]);
        if (n[2] > 0.05) {
          const r = 27 * s,
            G = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
          G.addColorStop(0, "rgba(226,96,70,.5)");
          G.addColorStop(1, "rgba(226,96,70,0)");
          c.fillStyle = G;
          c.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r);
        }
        const n2 = H.gira([d * 0.95, 0, 0.3]);
        if (n2[2] > -0.35) {
          stri(
            c,
            H,
            [
              [d * 108, -24, -8],
              [d * 98, -12, 34],
              [d * 82, -6, 56],
            ],
            11,
          );
          stri(
            c,
            H,
            [
              [d * 112, 10, -6],
              [d * 102, 18, 30],
              [d * 86, 20, 52],
            ],
            12,
          );
          stri(
            c,
            H,
            [
              [d * 112, 44, 0],
              [d * 98, 48, 34],
              [d * 82, 42, 52],
            ],
            10,
          );
          stri(
            c,
            H,
            [
              [d * 92, -58, -6],
              [d * 82, -52, 36],
              [d * 70, -54, 56],
            ],
            10,
          );
        }
        stri(
          c,
          H,
          [
            [d * 20, -100, 24],
            [d * 24, -82, 58],
            [d * 18, -64, 80],
          ],
          11,
        );
        stri(
          c,
          H,
          [
            [d * 46, -90, 18],
            [d * 48, -74, 52],
            [d * 40, -62, 72],
          ],
          10,
        );
      }
      stri(
        c,
        H,
        [
          [0, -108, 20],
          [1, -88, 58],
          [0, -58, 86],
        ],
        13,
      );
      // ombra lieve del setto
      tratto(
        c,
        [
          [-16, -18, 98],
          [-17, 6, 108],
          [-20, 24, 112],
        ].map((q) => H.pro(q)),
        ow * 0.8,
        "rgba(140,70,40,.4)",
      );
      tratto(
        c,
        [
          [16, -18, 98],
          [17, 6, 108],
          [20, 24, 112],
        ].map((q) => H.pro(q)),
        ow * 0.8,
        "rgba(140,70,40,.4)",
      );
    },
  });
  // bocca
  const ya = 58,
    sm = sorriso;
  const M = [
    [-40, ya - 6 - sm * 14, 92],
    [-22, ya + 8, 106],
    [0, ya - 4, 116],
    [22, ya + 8, 106],
    [40, ya - 6 - sm * 14, 92],
  ];
  if (bocca > 0.05) {
    const mo = bocca * 32,
      up = curva(
        [
          [-27, ya + 4, 102],
          [-12, ya + 6, 110],
          [0, ya - 2, 116],
          [12, ya + 6, 110],
          [27, ya + 4, 102],
        ].map((q) => H.pro(q)),
      ),
      lo = curva(
        [
          [25, ya + 8, 100],
          [13, ya + 7 + mo, 104],
          [-13, ya + 7 + mo, 104],
          [-25, ya + 8, 100],
        ].map((q) => H.pro(q)),
      );
    const f = new Path2D();
    up.concat(lo).forEach((q, i) => (i ? f.lineTo(q[0], q[1]) : f.moveTo(q[0], q[1])));
    f.closePath();
    c.fillStyle = "#74302f";
    c.fill(f);
    c.save();
    c.clip(f);
    const l = H.pro([0, ya + 14 + mo, 96]);
    c.fillStyle = "#e58b80";
    c.beginPath();
    c.ellipse(l[0], l[1], 20 * s, 13 * s, 0, 0, TAU);
    c.fill();
    c.restore();
    c.strokeStyle = ZA.ink;
    c.lineWidth = ow * 0.8;
    c.stroke(f);
  }
  tratto(
    c,
    M.map((q) => H.pro(q)),
    ow * 1.6,
    ZA.ink,
    [0.1, 0.1],
  );
  tratto(
    c,
    [
      [0, 38, 120],
      [0, 46, 119],
      [0, ya - 3, 116],
    ].map((q) => H.pro(q)),
    ow * 1.2,
    ZA.ink,
    [0.6, 0.6],
  );
  {
    const N = curva(
      [
        [-17, 24, 116],
        [0, 20, 121],
        [17, 24, 116],
        [10, 36, 121],
        [0, 42, 122],
        [-10, 36, 121],
      ].map((q) => H.pro(q)),
      6,
      true,
    );
    const f = new Forma().poli(N);
    pezzo(pn, f, { base: ZA.naso, w: ow * 0.8, ink: ZA.ink, luce: [2 * s, -4 * s] });
    const q = H.pro([5, 26, 122]);
    c.fillStyle = "rgba(255,240,230,.75)";
    c.beginPath();
    c.ellipse(q[0], q[1], 4.5 * s, 2.4 * s, 0, 0, TAU);
    c.fill();
  }
  for (const d of (testaYaw < 0 ? [1, -1] : [-1, 1]).reverse()) {
    const T = 0.5,
      u = [Math.cos(T) * 25 * (1 + sorpresa * 0.1), 0, -d * Math.sin(T) * 25];
    occhio(pn, H, [d * 45, -4, 86], u, [0, 29 * (1 + sorpresa * 0.12), 5], {
      chiuso,
      gx,
      gy,
      iride: "#b4d977",
      iride2: "#3f7a3c",
      pelle: ZA.base,
      ink: "#2a1712",
      w: ow * 1.05,
      pup: pup,
      rabbia,
      felice,
      sotto: felice * 0.4 + rabbia * 0.5,
      ciglia: 1,
      irr: 0.9,
    });
  }
  // vibrisse
  for (const d of [-1, 1]) {
    const n = H.gira([d * 0.6, 0, 0.8]);
    if (n[2] < 0) continue;
    for (const [y, e, k] of [
      [44, 34, 0],
      [52, 54, 1],
      [60, 74, 2],
    ])
      tratto(
        c,
        [
          [d * 36, y, 100],
          [d * 76, (y + e) / 2 - 3, 92],
          [d * 122, e + Math.sin(t * 2 + k) * 2, 70],
        ].map((q) => H.pro(q)),
        ow * 0.55,
        "rgba(255,250,240,.95)",
        [0.9, 0],
      );
  }
}

export const pupazzo: Pupazzo<PosaZara> = { id: "zara", scala: 1.5, disegna: zara };
