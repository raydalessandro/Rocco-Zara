// cartoni/cel/inserti/barca/index.ts — la barca di Brénta: fondo piatto, prua alzata, legno consumato (ep02 p.5-15, ep04).
//
// In due parti: «dietro» (l'interno, il bordo lontano, il remo lontano) e «davanti» (la fiancata
// che copre le zampe di chi è a bordo, il remo vicino, l'acqua che la bagna). Come si usa: bordo.ts.

import type { Inserto, Penna } from "../../motore/contratti";
import { Forma, pezzo, segui, tratto } from "../../motore/inchiostro";
import { type P, clamp, dado, lerp } from "../../motore/numeri";
import { vista } from "../../attrezzi/corpo/pelle";
import { BRENTA, type DatiBarca, FETTE, type Lato, MEZZA, POPPA, orlo, remo, scafoDi, sullaBarca } from "./bordo";

const LEGNO = { fuori: "#94683f", chiaro: "#c79a64", dentro: "#5d4130", fondo: "#77543a", remo: "#a8865c", ink: "#33221a", corda: "#b59a68" };
const N = 30; // le fette larghe: oltre ci sono quelle fitte della punta

/** Da lontano si rimpicciolisce tutto attorno a (x, y); l'inchiostro cala meno, così la barca non svanisce. */
function barca(pn: Penna, d: DatiBarca): void {
  const { c } = pn;
  c.save();
  c.translate(d.x, d.y);
  c.scale(d.scala, d.scala);
  c.translate(-d.x, -d.y);
  scafo({ ...pn, w: pn.w / Math.sqrt(d.scala) }, d);
  c.restore();
}

function scafo(pn: Penna, d: DatiBarca): void {
  const { c } = pn;
  const w = pn.w;
  const B = sullaBarca(d);
  const S = scafoDi(d);
  const { vicina, viaDaNoi, bordo, corso } = S;
  const riga = (Q: P[], col: string, sp: number) => {
    c.beginPath();
    segui(c, Q);
    c.strokeStyle = col;
    c.lineWidth = sp;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.stroke();
  };
  const orla = (Q: P[], sp: number) => {
    riga(Q, LEGNO.ink, sp + w * 2);
    riga(Q, LEGNO.chiaro, sp);
    riga(Q.map((q) => [q[0], q[1] - sp * 0.22]), "rgba(255,236,196,.45)", sp * 0.22);
  };
  /** l'orlo di una fiancata, solo dove dà il fuori (davanti a chi è a bordo) o il dentro (dietro) */
  const orlaTratti = (l: Lato, fuori: boolean, sp: number) => {
    for (const [a, b] of S.tratti(l, fuori)) orla(bordo(l).slice(a, b + 1), sp);
  };
  /** il dritto di prua: davanti quando la barca viene, dietro la gente quando va via */
  const dritto = () => {
    const pr = [B([0, orlo(1)[1] - 34, MEZZA + 16]), B([0, -80, MEZZA - 6]), B([0, 0, MEZZA - 44])];
    galla(() => {
      riga(pr, LEGNO.ink, 20 + w * 2);
      riga(pr, LEGNO.chiaro, 20);
    });
  };
  /** solo quello che sta fuori dall'acqua */
  const galla = (fai: () => void) => {
    c.save();
    c.beginPath();
    c.rect(d.x - 1400, d.y - 1600, 2800, 1604);
    c.clip();
    fai();
    c.restore();
  };
  const disegnaRemo = (l: Lato) => {
    const R = remo(l, d.fase, d.fermo);
    const p0 = B(POPPA);
    const V = vista(p0[0], p0[1], BRENTA, d.yaw);
    const [a, b] = [V.pro(R.scalmo), V.pro(R.pala)];
    const l2 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(b[0] - a[0]) / l2, (b[1] - a[1]) / l2];
    const giro = [a, [lerp(a[0], b[0], 0.66), lerp(a[1], b[1], 0.66)]];
    const F = new Forma().gusci(giro.map((q) => [q[0], q[1], 8]));
    // la pala, larga e consumata in punta
    F.gusci([[lerp(a[0], b[0], 0.66), lerp(a[1], b[1], 0.66), 8], [b[0] - n[0] * 70, b[1] - n[1] * 70, 21], [b[0], b[1], 17]]);
    const legno = () => pezzo(pn, F, {
      base: LEGNO.remo, w: w * 0.95, ink: LEGNO.ink, luce: [3, -4],
      deco: (c) => {
        tratto(c, [[a[0], a[1]], [b[0], b[1]]], 2.4, "rgba(70,46,28,.4)", [0.8, 0.8]);
      },
    });
    galla(legno);
    // sott'acqua si intravede solo quello dalla nostra parte: l'altro sta dietro lo scafo
    if (l === vicina) {
      c.save();
      c.beginPath();
      c.rect(a[0] - 700, d.y, 1400, 400);
      c.clip();
      c.globalAlpha = 0.22;
      legno();
      c.restore();
    }
    const s = (d.y - a[1]) / (b[1] - a[1]);
    if (b[1] > d.y && s > 0) {
      const X = lerp(a[0], b[0], s);
      for (const [r, q] of [[46, 0], [74, 7]]) tratto(c, [[X - r, d.y + q], [X, d.y + 6 + q], [X + r, d.y + q]], 4, "rgba(240,246,244,.8)");
    } else {
      // la pala che torna gocciola
      const r = dado(7 + l);
      for (let i = 0; i < 5; i++) {
        const g = (d.t * 1.6 + r()) % 1;
        const Y = b[1] + 14 + g * g * 150;
        if (Y < d.y && d.fermo < 0.95) tratto(c, [[b[0] + (r() - 0.5) * 34, Y - 9], [b[0] + (r() - 0.5) * 2, Y]], 3.4, "rgba(240,247,250,.85)", [0, 0.8]);
      }
    }
  };
  // lo scalmo: due pioli e il giro di corda, dove gira il remo
  const scalmo = (l: Lato) => {
    const p0 = B(POPPA);
    const V = vista(p0[0], p0[1], BRENTA, d.yaw);
    const [sx, sy, sz] = remo(l, 0, 0).scalmo;
    for (const z of [-9, 9]) {
      const Q = [V.pro([sx, sy + 26, sz + z]), V.pro([sx, sy - 9, sz + z])];
      riga(Q, LEGNO.ink, 11 + w * 2);
      riga(Q, LEGNO.fuori, 11);
    }
    riga([V.pro([sx, sy + 7, sz - 12]), V.pro([sx, sy + 10, sz + 12])], LEGNO.corda, 6);
  };

  /** il telo di canne: una gobba bassa tra i due banchi e la prua, legata con due giri di corda */
  const telo = () => {
    const via = d.scostato;
    const [z0, z1] = [lerp(0.06, 0.34, via), lerp(0.64, 0.74, via)];
    const P = (u: number, v: number) => {
      // u lungo la barca, v da un bordo all'altro
      const z = lerp(z0, z1, u);
      const [b, h] = orlo(z);
      const gobba = Math.pow(Math.sin(Math.PI * clamp(0.06 + u * 0.88)), 0.55) * Math.sin(Math.PI * v);
      const sotto = [0.3, 0.68].reduce((k, m, i) => k + Math.exp(-Math.pow((u - m) / 0.13, 2)) * (13 + d.muove * 9 * Math.sin(d.t * (3.1 + i) + i * 2)), 0);
      const vivo = Math.sin(d.t * 1.3 + u * 5) * 2;
      return B([lerp(-1, 1, v) * b * 0.96, h + 10 - gobba * lerp(74 + sotto + vivo, 66 + 16 * Math.sin(u * 9) + vivo, via) + via * 14 * (1 - u) * (1 - v), z * MEZZA]).slice(0, 2);
    };
    const passi = Array.from({ length: 25 }, (_, i) => i / 24);
    const cima = passi.map((u) => [0.2, 0.35, 0.5, 0.65, 0.8].map((v) => P(u, v)).reduce((a, q) => (q[1] < a[1] ? q : a)));
    const lato = vicina < 0 ? 0 : 1;
    const F = new Forma().poli([...cima, ...passi.map((u) => P(u, lato)).reverse()]);
    pezzo(pn, F, {
      base: "#b7a066", w, ink: LEGNO.ink, luce: [8, -12], ombra: "rgb(186,164,150)",
      deco: (c) => {
        // le canne, per lungo, e le legature di traverso
        for (let j = 0; j <= 9; j++) riga(passi.map((u) => P(u, lerp(lato, 0.5, j / 9))), "rgba(96,74,38,.5)", 2.2);
        for (let i = 1; i < 12; i++) riga([0, 0.12, 0.25, 0.38, 0.5].map((v) => P(i / 12, lerp(lato, 1 - lato, v))), "rgba(120,94,50,.55)", 3);
      },
    });
    for (const u of via > 0.5 ? [0.84] : [0.24, 0.76]) {
      const Q = [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((v) => P(u, lerp(lato, 1 - lato, v)));
      riga(Q, LEGNO.ink, 7 + w * 1.6);
      riga(Q, LEGNO.corda, 7);
    }
  };

  /** lo specchio di poppa: si vede da fuori quando la barca va via, da dentro quando viene */
  const specchio = (col: string, fuori: boolean) => {
    const [b, h] = orlo(-1);
    const S = (x: number, k: number) => B([x * b * lerp(1, 0.72, k * k), lerp(h, 66, k), -MEZZA + 26 * k]).slice(0, 2);
    const F = new Forma().poli([S(-1, 0), S(1, 0), ...[0.25, 0.5, 0.75, 1].map((k) => S(1, k)), ...[1, 0.75, 0.5, 0.25].map((k) => S(-1, k))]);
    galla(() => pezzo(pn, F, { base: col, w, ink: LEGNO.ink, luce: [8, -10], forza: fuori ? 1 : 0, ombra: "rgb(188,160,164)", deco: (c) => {
      for (const k of [0.27, 0.52, 0.77]) riga([S(-1, k), S(1, k)], "rgba(52,32,20,.75)", 3.4);
      if (!fuori) return;
      c.fillStyle = "rgba(46,32,30,.34)";
      c.fillRect(d.x - 900, d.y - 24, 1800, 30);
    } }));
    orla([S(-1, 0), S(1, 0)], fuori ? 15 : 12);
  };

  if (d.parte === "dietro") {
    if (viaDaNoi < -0.12) specchio(LEGNO.dentro, false);
    const lontana = -vicina as Lato;
    disegnaRemo(lontana);
    if (viaDaNoi > 0) dritto();
    const F = new Forma().poli([...bordo(lontana), ...bordo(vicina, 26).reverse()]);
    pezzo(pn, F, {
      base: LEGNO.dentro, w, ink: LEGNO.ink, forza: 0,
      deco: (c) => {
        // il fasciame di dentro, le costole
        for (const g of [20, 40]) riga(bordo(lontana, g), "rgba(34,22,16,.5)", 2.4);
        for (let i = 3; i < N; i += 3) {
          const [b, h] = orlo(FETTE[i]);
          const Q = [B([-vicina * b, h, FETTE[i] * MEZZA]), B([-vicina * b * 0.9, h + 90, FETTE[i] * MEZZA])];
          riga(Q, "#73513a", 12);
          riga(Q.map((q) => [q[0] + 6, q[1]]), "rgba(30,20,15,.45)", 3);
        }
      },
    });
    // i banchi di traverso
    for (const z of [-0.12, 0.46]) {
      const [b, h] = orlo(z);
      const q = (x: number, dz: number, dy = 0) => B([x * b * 0.96, h + 22 + dy, z * MEZZA + dz]).slice(0, 2);
      pezzo(pn, new Forma().poli([q(-1, -34), q(-1, 34), q(1, 34), q(1, -34)]), { base: LEGNO.fondo, w: w * 0.8, ink: LEGNO.ink, forza: 0 });
    }
    orlaTratti(lontana, false, 13);
    orlaTratti(vicina, false, 15);
    scalmo(lontana);
    if (d.telo) telo();
    // la cima arrotolata a prua
    const p = B([0, orlo(0.72)[1] - 4, 0.72 * MEZZA]);
    for (const [r, h] of [[44, 0], [38, -11], [30, -21]]) {
      for (const [col, sp] of [[LEGNO.ink, 12 + w * 1.6], [LEGNO.corda, 12]] as const) {
        c.strokeStyle = col;
        c.lineWidth = sp;
        c.beginPath();
        c.ellipse(p[0], p[1] + h, r, r * 0.34, 0, 0, Math.PI * 2);
        c.stroke();
      }
    }
    return;
  }

  // ---- davanti: tutto il legno che ci dà il fuori
  const F = new Forma();
  for (const q of S.riquadri()) F.poli(q);
  galla(() => pezzo(pn, F, {
    base: LEGNO.fuori, w, ink: LEGNO.ink, luce: [10, -16], ombra: "rgb(188,160,164)",
    deco: (c) => {
      const venature = dado(31);
      for (const k of [0.27, 0.52, 0.77]) {
        for (const l of [-1, 1] as const)
          for (const [a, b] of S.tratti(l, true)) {
            riga(corso(l, k).slice(a, b + 1), "rgba(52,32,20,.75)", 3.4);
            riga(corso(l, k + 0.022).slice(a, b + 1), "rgba(226,180,124,.35)", 2.6);
          }
      }
      // le venature e i chiodi: pochi, sparsi
      for (let i = 0; i < 34; i++) {
        const k = 0.05 + venature() * 0.68;
        const C = corso(vicina, k);
        const a = Math.floor(venature() * (N - 5));
        const V = C.slice(a, a + 2 + Math.floor(venature() * 3));
        if (S.fuori(vicina, a + V.length - 2)) tratto(c, V, 2.6, "rgba(66,40,24,.34)");
      }
      for (let i = 2; i < N && S.fuori(vicina, i); i += 5)
        for (const k of [0.2, 0.45]) {
          const q = corso(vicina, k)[i];
          c.fillStyle = "rgba(48,30,20,.7)";
          c.beginPath();
          c.arc(q[0], q[1], 3, 0, 7);
          c.fill();
        }
      // il legno bagnato, a filo d'acqua
      c.fillStyle = "rgba(46,32,30,.34)";
      c.fillRect(d.x - 900, d.y - 24, 1800, 30);
    },
  }));
  if (viaDaNoi > 0.12) specchio("#855c37", true);
  orlaTratti(-vicina as Lato, true, 15);
  if (viaDaNoi <= 0) dritto();
  orlaTratti(vicina, true, 15);
  // il bordo dove la zampa batte da anni è lucido
  const L = bordo(vicina).slice(5, 9);
  riga(L.map((q) => [q[0], q[1] - 3]), "rgba(255,240,205,.55)", 5);
  scalmo(vicina);
  // l'acqua che la bagna
  const verso = Math.sign(Math.sin(d.yaw) || 1) * Math.max(0.35, Math.abs(Math.sin(d.yaw))); // di scorcio la scia si stringe
  const va = 1 - clamp(d.fermo);
  for (const [a, b, q, sp] of [[-800, 790, 3, 6], [-560, 300, 15, 4], [-120, 700, 24, 3.4]])
    tratto(c, [0, 0.25, 0.5, 0.75, 1].map((u) => [d.x + verso * lerp(a, b, u), d.y + q + Math.sin(d.t * 2.3 + u * 9 + q) * 3]), sp, "rgba(240,246,244,.8)");
  // il baffo di prua, quando va
  if (va > 0.05) for (const [l, q] of [[150, 6], [104, 18]]) tratto(c, [[d.x + verso * (MEZZA - 30), d.y - 6 * va], [d.x + verso * (MEZZA - 90), d.y + q], [d.x + verso * (MEZZA - 90 - l), d.y + q + 9]], 6 * va, "rgba(246,250,248,.85)", [0.3, 0]);
  disegnaRemo(vicina);
}

export const inserto: Inserto<DatiBarca> = { id: "barca", disegna: barca };
