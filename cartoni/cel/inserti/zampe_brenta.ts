// cartoni/cel/inserti/zampe_brenta.ts — le zampe davanti di Brénta, da vicino e dall'alto (ep02 p.12-14).
//
// Corte, palmate, le palmature rigate dalla corda. Stessa misura di `corda` e di `zampa`: (x, y) è
// il punto della corda in mezzo alle due zampe. La corda che pesano e strappano è quella di `corda`
// (non la disegna questo inserto: con `strappo(u)` si sa di quanto si sposta); quella che annodano è
// il capo di rete, ed è qui dentro.
//   pesa      le dita sotto e sopra la corda, la soppesano: un giro lento per u 0 → 1
//   strappa   u 0 → 0,35 prendono; un colpo secco; da 0,6 lasciano andare. Il nodo non si muove
//   annoda    due giri (u fino a 0,7), poi la stretta

import type { Inserto, Penna } from "../motore/contratti";
import { Forma, pezzo, tratto } from "../motore/inchiostro";
import { type P, TAU, curva, lerp, mix, rampa } from "../motore/numeri";

export interface DatiZampeBrenta {
  x: number;
  y: number;
  gesto: "pesa" | "strappa" | "annoda";
  /** a che punto è il gesto, 0…1 */
  u: number;
  scala?: number;
}
const Z = { pelo: "#4a382a", pelle: "#7b5d49", riga: "#d9c9a6", unghia: "#cbb793", ink: "#241913" };
/** Lo spago verde della rete: lo stesso del suo nodo in corda.ts. */
const SPAGO = { fibra: "#6f9187", scura: "#466259", chiara: "#aac6ba", ink: "#24322f" };
const CO = { fibra: "#b59a68", scura: "#80683d", chiara: "#dcc692", ink: "#3b2a1c" };

/** Di quanto si tende la corda nello strappo, 0…1: serve a chi disegna la corda. */
export const strappo = (u: number): number => rampa(u, 0.35, 0.42) * (1 - rampa(u, 0.6, 0.78));

/** Una zampa: (x, y) dove poggiano le dita, il braccio arriva da `angolo` (0 = dal basso, + = da sinistra). */
function zampa(pn: Penna, x: number, y: number, angolo: number, s: number, alza: number, stringe: number): void {
  const { c } = pn;
  const [ca, sa] = [Math.cos(angolo), Math.sin(angolo)];
  const S = s * (1 + alza * 0.05);
  const su = -alza * 60 * s;
  const q = (a: number, f: number): P => [x + (a * ca + f * sa) * S, y + su + (a * sa - f * ca) * S];
  const b = (a: number, f: number, r: number): P => [...q(a, f), r * S];
  const k = 1 - stringe * 0.34;
  const DITA = [[-74, -4], [-40, 32], [0, 45], [40, 32], [74, -4]].map(([a, f]) => [a * k, f - stringe * 22]);
  const palmo = b(0, -48, 47);
  const braccio = new Forma().catena([palmo, b(0, -130, 45), b(-4, -260, 58), b(-8, -520, 84), b(-8, -1300, 120)]);
  // la palmatura: tesa tra un dito e l'altro, scavata in mezzo
  const tela = curva([[-58 * k, -58], DITA[0], [-52 * k, 2], DITA[1], [-19 * k, 24], DITA[2], [19 * k, 24], DITA[3], [52 * k, 2], DITA[4], [58 * k, -58]].map(([a, f]) => q(a, f)), 5);
  const mano = new Forma().poli(tela).gusci([palmo]);
  const dita = new Forma();
  for (const [a, f] of DITA) dita.gusci([b(a * 0.45, -44, 17), b(a, f, 14)]);
  c.save();
  c.translate(-pn.luce.lato * (10 + alza * 34) * s, 13 - su + alza * 18);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = `rgba(104,88,108,${lerp(0.6, 0.3, alza)})`;
  c.fill(mano.p);
  c.fill(braccio.p);
  c.restore();
  pezzo(pn, mano, { base: Z.pelle, ink: Z.ink, luce: [6 * S, -7 * S], ombra: "rgb(178,150,154)", deco: (c) => {
    // le righe chiare che la corda ha lasciato, di traverso
    for (const f of [-20, -4, 12]) tratto(c, curva([[-86 * k, f - 26], [-38 * k, f - 2], [0, f + 6], [38 * k, f - 2], [86 * k, f - 26]].map(([a, g]) => q(a, g)), 5), 5.5 * S, mix(Z.riga, Z.pelle, 0.2), [0.3, 0.3]);
  } });
  pezzo(pn, braccio, { base: Z.pelo, ink: Z.ink, luce: [13 * S, -13 * S], ombra: "rgb(168,146,158)", deco: (c) => {
    // il lucido del bagnato
    for (const [a, f, l] of [[-22, -120, 60], [10, -190, 80], [-30, -270, 90], [26, -330, 80], [-4, -430, 110]]) tratto(c, [q(a, f), q(a + 3, f - l / 2), q(a, f - l)], 7 * S, mix(Z.pelo, "#d8cdbb", 0.42), [0.1, 0.1]);
  } });
  pezzo(pn, dita, { base: Z.pelo, ink: Z.ink, luce: [4 * S, -5 * S], ombra: "rgb(168,146,158)", deco: (c) => {
    for (const [a, f] of DITA) tratto(c, [q(a * 0.6 - 3, -28), q(a * 0.95 - 3, f - 6)], 5 * S, mix(Z.pelo, "#d8cdbb", 0.4), [0.1, 0.1]);
  } });
  // unghie corte, chiare
  for (const [a, f] of DITA) pezzo(pn, new Forma().gusci([b(a, f + 9, 5.5), b(a * 1.03, f + 17, 2.4)]), { base: Z.unghia, w: pn.w * 0.7, ink: Z.ink, forza: 0 });
}

/** Il capo di rete: sottile, ritorto. */
function capo(pn: Penna, Q: readonly P[], r: number): void {
  pezzo(pn, new Forma().catena(Q.map((q) => [q[0], q[1], r])), { base: SPAGO.fibra, ink: SPAGO.ink, luce: [0, -r * 0.55], deco: (c) => {
    let via = 0;
    for (let i = 1; i < Q.length; i++) {
      const [a, b] = [Q[i - 1], Q[i]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      via += l;
      if (via < r * 1.1) continue;
      via = 0;
      const [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const p = (u: number, v: number): P => [b[0] + dx * u - dy * v, b[1] + dy * u + dx * v];
      tratto(c, [p(-r * 0.6, r), p(0, 0), p(r * 0.6, -r)], r * 0.24, SPAGO.scura, [0.6, 0.6]);
      tratto(c, [p(-r * 0.1, r * 0.4), p(r * 0.5, -r * 0.6)], r * 0.22, SPAGO.chiara);
    }
  } });
}

function zampe(pn: Penna, { x, y, gesto, u, scala: s = 1 }: DatiZampeBrenta): void {
  const P0 = (a: number, b: number): P => [x + a * s, y + b * s];
  const due = (dx: P, dy: P, alza: P, stringe: P) => {
    zampa(pn, ...(P0(-dx[0], dy[0]) as [number, number]), 0.42, s, alza[0], stringe[0]);
    zampa(pn, ...(P0(dx[1], dy[1]) as [number, number]), -0.42, s, alza[1], stringe[1]);
  };
  if (gesto === "pesa") {
    // una scende mentre l'altra sale: sente il peso, non la stringe
    const o = Math.sin(u * TAU);
    due([175 + o * 10, 175 - o * 10], [4, 4], [0.1 + 0.1 * o, 0.1 - 0.1 * o], [0.25 + 0.12 * o, 0.25 - 0.12 * o]);
    return;
  }
  if (gesto === "strappa") {
    const presa = rampa(u, 0.08, 0.3) * (1 - rampa(u, 0.78, 0.95));
    const tira = strappo(u);
    due([165 + 46 * tira, 165 + 46 * tira], [4 + 8 * tira, 4 + 8 * tira], [0.16 * (1 - presa), 0.16 * (1 - presa)], [0.2 + 0.75 * presa, 0.2 + 0.75 * presa]);
    return;
  }
  // annoda: la sinistra tiene, la destra gira due volte attorno, poi tirano tutte e due
  const gira = rampa(u, 0.04, 0.7) * 2;
  const stretta = rampa(u, 0.74, 0.88);
  const r = 15 * s;
  const an = gira * TAU - Math.PI / 2;
  const ferma = P0(-118 - 60 * stretta, 26);
  const muove: P = [lerp(P0(66 + Math.cos(an) * 74, 0)[0], P0(178, 0)[0], stretta), lerp(P0(0, 10 + Math.sin(an) * 62)[1], P0(0, 26)[1], stretta)];
  // il capo fermo, che va dalla rete alla zampa che tiene, e passa per il nodo
  capo(pn, curva([P0(-760, -150), P0(-430, -60), ferma, P0(-50, 6), P0(0, 0), P0(60, -6), P0(260, -70), P0(760, -190)], 9), r);
  // i giri fatti finora: larghi, poi la stretta li chiude
  const largo = lerp(56, 23, stretta) * s;
  const alto = lerp(60, 30, stretta) * s;
  const passi = Math.floor(gira * 26);
  const G = Array.from({ length: passi + 1 }, (_, i) => {
    const a = (i / 26) * TAU - Math.PI / 2;
    const giro = i / 26;
    return P0(((giro - 1) * lerp(34, 24, stretta)) + (Math.cos(a) * largo) / s * 0.55, (Math.sin(a) * alto) / s);
  });
  if (passi > 1) capo(pn, [...G, ...curva([G[passi], [(G[passi][0] + muove[0]) / 2, (G[passi][1] + muove[1]) / 2 + 6 * s], muove], 5).slice(1)], r);
  zampa(pn, ferma[0], ferma[1], 0.5, s, 0, 0.8);
  zampa(pn, muove[0] + 14 * s, muove[1] + 12 * s, -0.5, s, 0.12 * (1 - stretta), 0.85);
}

export const inserto: Inserto<DatiZampeBrenta> = { id: "zampe_brenta", disegna: zampe };
