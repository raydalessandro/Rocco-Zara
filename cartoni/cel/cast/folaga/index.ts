// cartoni/cel/cast/folaga/index.ts — la folaga: nera, il becco e lo scudo bianchi (ep02 p.1: annuncia il lago).
//
// `y` è il pelo dell'acqua. Nuota col dondolio del collo e chiama a collo teso.
import type { Penna, PosaBase, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, curva, lerp, palla, terna } from "../../motore/numeri";
import { voltaOcchio } from "../../attrezzi/corpo/attacchi";

export interface PosaFolaga extends PosaBase {
  /** il verso: collo teso, becco aperto, 0…1 */
  chiama?: number;
}
const K = { corpo: "#3b3d45", testa: "#26272d", lucido: "#676b78", scudo: "#f6f1e6", ink: "#17161a", iride: "#b8402c" };

function folaga(pn: Penna, { x, y, s, t }: Posto, posa: PosaFolaga): void {
  const { c } = pn;
  const w = pn.w * 0.85;
  const { yaw = 1.1, testaYaw = yaw, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, bocca = 0, passo = 0, chiama = 0 } = posa;
  const galla = Math.sin(t * 2.1) * 1.5;
  const B = terna([x, y + galla * s, 0], { yaw, s });
  const b = (p: P) => palla(B, p, p[3]);
  const avanti = B.gira([0, 0, 1])[2];
  const cenno = passo ? Math.sin(passo) * 6 : 0;
  const corpo = () => {
    const F = new Forma().gusci([[0, -20, -18, 34], [0, -18, 14, 32], [0, -14, 30, 22]].map(b)).gusci([b([0, -30, -34, 20]), b([0, -38, -64, 5])]);
    pezzo(pn, F, {
      base: K.corpo, w, ink: K.ink, luce: [7 * s, -8 * s], ombra: "rgb(150,140,168)",
      deco: (c) => {
        // l'ala chiusa: tre file di penne
        for (const d of [-1, 1]) {
          if (B.gira([d, 0, 0])[2] < 0.1) continue;
          for (const [a, h] of [[0, -32], [-4, -22], [-10, -13]])
            tratto(c, [[d * 27, h, 22 + a], [d * 34, h + 7, -8 + a], [d * 24, h - 1, -44 + a]].map((p) => B.pro(p)), w * 1.3, K.lucido);
          for (const z of [-14, -28, -42]) tratto(c, [[d * 31, -20, z + 12], [d * 30, -13, z], [d * 24, -14, z - 10]].map((p) => B.pro(p)), w * 0.9, K.ink);
        }
      },
    });
  };
  const testa = () => {
    const su = chiama * 15;
    const cima = [0, -66 - su, 34 + cenno + chiama * 7];
    const n = B.pro(cima);
    const H = terna([n[0], n[1], n[2]], { yaw: testaYaw, pitch: testaPitch - chiama * 0.16, roll: testaRoll, s: s * 1.12 });
    const h = (a: number, d: number, z: number, r: number) => palla(H, [a, d, z], r);
    const pro = (p: P) => H.pro(p);
    const vede = (p: P) => H.gira(p)[2];
    const guarda = vede([0, 0, 1]);
    const becco = () => {
      const ap = Math.max(chiama, bocca) * 9;
      if (ap > 0.5) pezzo(pn, new Forma().poli(curva([[-5, 9, 24], [5, 9, 24], [3, 9 + ap * 0.9, 40], [0, 9 + ap, 45], [-3, 9 + ap * 0.9, 40]].map(pro), 5, true)), { base: K.scudo, w: w * 0.8, ink: K.ink, forza: 0.6, luce: [2 * s, -2 * s] });
      // il becco e lo scudo sulla fronte: un pezzo solo, bianco
      const Q = [[0, -17, 21], [7, -10, 25], [7, 2, 27], [5, 8, 34], [0, 8.5, 49], [-5, 8, 34], [-7, 2, 27], [-7, -10, 25]].map(pro);
      pezzo(pn, new Forma().poli(curva(Q, 5, true)).gusci([h(0, 2, 24, 7), [...pro([0, 7, 47]).slice(0, 2), 1.6 * s]]), { base: K.scudo, w: w * 0.8, ink: K.ink, luce: [2 * s, -2.5 * s] });
    };
    // passato il profilo il becco spunta da dietro la testa
    if (guarda < 0) becco();
    const F = new Forma().arto([b([0, -26, 24, 23]), b([0, -46 - su * 0.5, 30 + cenno * 0.6, lerp(17, 14, chiama)]), [n[0], n[1], 16 * s]]).gusci([h(0, 0, 0, 23), h(0, 3, 9, 19)]);
    const a = B.pro([0, -20, 26]);
    pezzo(pn, F, { base: K.testa, w, ink: K.ink, luce: [5 * s, -6 * s], ombra: "rgb(150,140,168)", sfuma: [a[0], a[1], a[0], a[1] - 18 * s], deco: (c) => tratto(c, [[-12, -16, 8], [0, -21, 4], [12, -16, 8]].map(pro), w * 1.4, K.lucido) });
    if (guarda >= 0) becco();
    for (const d of [-1, 1]) {
      const R = 7.4;
      occhio(pn, H, [d * 15, -4, 17], [Math.cos(0.8) * R, 0, -d * Math.sin(0.8) * R], [0, R, 0], { chiuso: Math.max(chiuso, voltaOcchio(vede, d, 0.8)), gx, gy, iride: "#d8583a", iride2: K.iride, pup: 0.5, pelle: K.testa, ink: K.ink, w: w * 0.8, irr: 0.94 });
    }
  };
  c.save();
  c.beginPath();
  c.rect(x - 400 * s, y - 600 * s, 800 * s, 602 * s);
  c.clip();
  if (avanti < -0.2) testa();
  corpo();
  if (avanti >= -0.2) testa();
  c.restore();
  // l'acqua attorno, e la scia se va
  for (const [l, q, a] of [[56, 1, 0.85], [84, 8, 0.6]]) tratto(c, [[x - l * s, y + q * s], [x, y + (q + 4) * s], [x + l * s, y + q * s]], 3 * s, `rgba(240,246,244,${a})`);
  if (passo) {
    const v = -Math.sign(Math.sin(yaw)) * s;
    for (const [q, k] of [[4, 1], [16, 0.75]]) tratto(c, [[x + 30 * v, y + 4 * s], [x + 110 * v, y + (q + 2) * s], [x + 210 * v * k, y + (q + 8) * s]], 3 * s, "rgba(240,246,244,.55)", [0.6, 0]);
  }
}
export const pupazzo: Pupazzo<PosaFolaga> = { id: "folaga", scala: 1.15, disegna: folaga };
