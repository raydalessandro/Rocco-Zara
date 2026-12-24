// cartoni/cel/cast/lince/carico.ts — quello che le linci portano in bocca nella piena (ep04 p.6 e p.12):
// il fratellino, un batuffolo per la collottola, e la cesta di giunchi coi topi d'acqua.
import type { Penna } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, type Terna, dado, lerp, mix, palla, terna } from "../../motore/numeri";
import { ciuffo } from "../../attrezzi/corpo/pelle";

/** `H` è la testa di chi porta; `k` quanto è grande quello che pende. */
export function carico(pn: Penna, H: Terna, cosa: "cucciolo" | "cesta", t: number, k: number): void {
  const m = H.pro([0, 62, 92]);
  const avanti = H.gira([0, 0, 1]);
  // la cesta è tonda: da ogni parte è larga uguale, e il manico gira tra i denti. Girarla la farebbe di carta, di profilo
  const yaw = cosa === "cesta" ? 0 : Math.atan2(avanti[0], avanti[2]);
  const B = terna([m[0], m[1], m[2]], { yaw, roll: Math.sin(t * 2.1) * 0.05, s: H.s * k });
  (cosa === "cucciolo" ? cucciolo : cesta)(pn, B, t);
}

/** Pende molle: la testa in su, le zampe raccolte, gli occhi chiusi. */
function cucciolo(pn: Penna, B: Terna, t: number): void {
  const { c } = pn;
  const w = pn.w * 0.9;
  const s = B.s;
  const [pelo, chiaro, macchia, ink] = ["#c39a6e", "#f0e6d3", "#6b5038", "#35281f"];
  const b = (p: P) => palla(B, p, p[3]);
  const pro = (p: P) => B.pro(p);
  const o0 = { base: pelo, w, ink, luce: [6 * s, -7 * s] as P, ombra: "rgb(196,166,166)" };
  const F = new Forma().gusci([[0, 10, 0, 12], [0, 62, 2, 47], [0, 104, 4, 52], [0, 132, 0, 42]].map(b));
  // un batuffolo: ciuffi tutt'attorno
  for (let i = 0; i < 15; i++) {
    const a = 0.7 + (i / 14) * (TAU - 1.4) + Math.PI / 2 + Math.PI;
    const d = [Math.cos(a), Math.sin(a), 0];
    F.poli(ciuffo((p) => [B.pro([0, 0, 0])[0] + p[0] * s, B.pro([0, 0, 0])[1] + p[1] * s], [d[0] * 47, 98 + d[1] * 60, 0], d, [d[1] * 0.4, 0.6, 0], 13, 13));
  }
  pezzo(pn, F, { ...o0, deco: (c) => {
    c.fillStyle = chiaro;
    c.fill(new Forma().gusci([b([0, 116, 44, 30]), b([0, 92, 44, 26])]).p);
    const r = dado(11);
    for (let i = 0; i < 12; i++) {
      const a = 1.0 + r() * 1.5;
      const l = r() < 0.5 ? -1 : 1;
      const y = 70 + r() * 70;
      const n = [Math.sin(a) * l, 0, Math.cos(a)];
      if (B.gira(n)[2] < 0.15) continue;
      tratto(c, [pro([n[0] * 48, y, n[2] * 48]), pro([n[0] * 48, y + 7, n[2] * 48])], 6 * s, macchia, [0.4, 0.3]);
    }
  } });
  // le zampine molli
  for (const [x, y, z] of [[-19, 146, 26], [19, 146, 26], [-15, 104, 50], [15, 104, 50]])
    pezzo(pn, new Forma().gusci([b([x, y, z, 11]), b([x * 1.05, y + 14 + Math.sin(t * 2.4 + x) * 1.5, z + 5, 12])]), { ...o0, luce: [3 * s, -4 * s], deco: (c) => {
      const q = b([x * 1.05, y + 16, z + 8, 10]);
      c.fillStyle = mix(chiaro, pelo, 0.2);
      c.beginPath();
      c.arc(q[0], q[1], q[2], 0, TAU);
      c.fill();
    } });
  // la testa: tonda, le orecchie corte coi ciuffi appena nati
  const o = B.pro([0, 56, 34]);
  const T = terna([o[0], o[1], o[2]], { yaw: Math.atan2(B.gira([0, 0, 1])[0], B.gira([0, 0, 1])[2]) * 0.7, pitch: 0.18, roll: 0.12, s: s * 0.62 });
  const h = (a: number, d: number, z: number, r: number) => palla(T, [a, d, z], r);
  for (const d of [-1, 1]) {
    pezzo(pn, new Forma().gusci([h(d * 44, -46, -8, 20), h(d * 60, -80, -10, 5)]), { ...o0, luce: [3 * s, -3 * s], deco: (c) => {
      c.fillStyle = "#d9b39c";
      c.fill(new Forma().gusci([h(d * 46, -48, 6, 11), h(d * 56, -68, 2, 3)]).p);
    } });
    tratto(c, [T.pro([d * 59, -76, -8]), T.pro([d * 66, -96, -12])], 8 * T.s, "#221d1a", [1, 0]);
  }
  const G = new Forma().gusci([h(0, 0, 0, 66), h(-30, 22, 14, 44), h(30, 22, 14, 44), h(0, 26, 46, 30)]);
  for (const d of [-1, 1]) for (const [y, l] of [[20, 14], [40, 18], [58, 14]]) G.poli(ciuffo((p) => T.pro(p), [d * (70 - Math.max(0, y - 40) * 0.7), y, 6], [d, 0.35, 0], [0, 0.8, 0], 11, l));
  pezzo(pn, G, { ...o0, deco: (c) => {
    c.fillStyle = chiaro;
    c.fill(new Forma().gusci([h(-22, 40, 50, 30), h(22, 40, 50, 30), h(0, 46, 60, 26)]).p);
    for (const [a, q] of [[-14, 0], [0, -4], [14, 0]]) tratto(c, [T.pro([a, -54 + q, 40]), T.pro([a * 1.2, -34 + q, 58])], 6 * T.s, macchia, [0.3, 0.1]);
  } });
  for (const d of [-1, 1]) occhio(pn, T, [d * 30, 6, 60], [20, 0, -d * 9], [0, 17, 4], { chiuso: 1, iride: "#b9a35e", iride2: "#5f5328", pelle: pelo, ink: "#231a14", w: w * 0.9 });
  pezzo(pn, new Forma().gusci([h(-6, 26, 82, 6), h(6, 26, 82, 6), h(0, 31, 83, 4)]), { base: "#b87f6b", w: w * 0.6, ink, forza: 0 });
  for (const d of [-1, 1]) tratto(c, [[0, 38, 82], [d * 8, 43, 79], [d * 17, 39, 72]].map((p) => T.pro(p)), w * 0.9, ink, [0.7, 0.1]);
}

/** Di giunchi intrecciati, col manico tra i denti; tre musi che spuntano. */
function cesta(pn: Penna, B: Terna, t: number): void {
  const { c } = pn;
  const w = pn.w * 0.9;
  const s = B.s;
  const [giunco, ombra, ink] = ["#b99a5a", "#8a6c3a", "#3a2a1a"];
  const pro = (p: P) => B.pro(p);
  const giro = (y: number, r: number, da = 0, a = TAU) => Array.from({ length: 25 }, (_, i) => pro([Math.sin(lerp(da, a, i / 24)) * r, y + Math.cos(lerp(da, a, i / 24)) * r * 0.24, 0]));
  const manico = (l: number) => [0, 0.2, 0.45, 0.7, 1].map((u) => pro([l * 66 * Math.sin((u * Math.PI) / 2), 4 + 92 * Math.pow(u, 1.6), 0]));
  const corda = (Q: P[], sp: number, col: string) => {
    tratto(c, Q, sp * s + w * 1.8, ink, [1, 1]);
    tratto(c, Q, sp * s, col, [1, 1]);
  };
  corda(manico(-1), 8, giunco);
  pezzo(pn, new Forma().poli(giro(98, 68)), { base: "#5a4326", w, ink, forza: 0 });
  // i topi d'acqua: bruni, tondi, le orecchie piccole
  [[2, 70, 0.1], [-36, 78, -0.45], [38, 77, 0.45]].forEach(([x, y, g], i) => {
    const su = Math.max(0, Math.sin(t * 1.3 + i * 1.9)) * 7;
    const o = pro([x, y - su, 6]);
    const T = terna([o[0], o[1], 0], { yaw: g + Math.sin(t * 0.9 + i * 2) * 0.35, pitch: -0.1, s: s * 0.95 });
    const h = (a: number, d: number, z: number, r: number) => palla(T, [a, d, z], r);
    const pelo = ["#7a5a3e", "#8b6a4a", "#6d5340", "#80624a"][i];
    const F = new Forma().gusci([h(0, 0, 0, 22), h(-9, 7, 6, 17), h(9, 7, 6, 17), h(0, 8, 17, 12), h(0, 30, -4, 14)]);
    for (const d of [-1, 1]) F.gusci([h(d * 18, -17, -4, 8.5)]);
    pezzo(pn, F, { base: pelo, w: w * 0.85, ink, luce: [3 * s, -4 * s], deco: (c) => {
      c.fillStyle = mix(pelo, "#e9dcc4", 0.6);
      c.fill(new Forma().gusci([h(-6, 13, 17, 9), h(6, 13, 17, 9)]).p);
    } });
    for (const d of [-1, 1]) {
      const q = h(d * 10, -2, 18, 4.6);
      c.fillStyle = "#1d1511";
      c.beginPath();
      c.arc(q[0], q[1], q[2], 0, TAU);
      c.fill();
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(q[0] + q[2] * 0.3, q[1] - q[2] * 0.35, q[2] * 0.36, 0, TAU);
      c.fill();
    }
    const n = h(0, 5, 28, 3.8);
    c.fillStyle = "#3a2622";
    c.beginPath();
    c.arc(n[0], n[1], n[2], 0, TAU);
    c.fill();
  });
  // la cesta, davanti
  const F = new Forma().poli([...giro(98, 68, -Math.PI / 2, Math.PI / 2), ...giro(158, 50, Math.PI / 2, -Math.PI / 2)]);
  pezzo(pn, F, { base: giunco, w, ink, luce: [8 * s, -6 * s], ombra: "rgb(186,160,150)", deco: (c) => {
    for (let j = 0; j < 6; j++) {
      const y = 104 + j * 10;
      const r = lerp(68, 50, j / 6);
      for (let i = 0; i < 11; i++) {
        const [a, b] = [i, i + 1].map((q) => ((q + (j % 2) * 0.5) / 11 - 0.52) * Math.PI);
        tratto(c, [a + 0.03, (a + b) / 2, b - 0.03].map((q, n) => pro([Math.sin(q) * r, y + Math.cos(q) * r * 0.24 - (n === 1 ? 2.5 : 0), 0])), 2.2 * s, ombra, [0.3, 0.3]);
      }
    }
  } });
  corda(giro(98, 69, -Math.PI / 2, Math.PI / 2), 8, mix(giunco, "#ead9a8", 0.3));
  corda(manico(1), 8, giunco);
}
