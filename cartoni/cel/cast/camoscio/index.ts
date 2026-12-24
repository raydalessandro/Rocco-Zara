// cartoni/cel/cast/camoscio/index.ts — il camoscio dell'Altura (ep03 p.7): attraversa i Massi in quattro tocchi.
//
// Mantello bruno-grigio, la riga scura sul dorso, la faccia chiara con la fascia nera dall'occhio al
// muso, le corna corte a uncino. Non guarda dove mette gli zoccoli. Per la regia: `balzi(tocchi, …)`.
import type { Penna, PosaBase, Posto, Pupazzo } from "../../motore/contratti";
import { Forma, type Pezzo, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, lerp, liscio, mix, palla, terna } from "../../motore/numeri";
import { dueOssa } from "../lince/cranio";
import { coda, oltreIlDorso, voltaOcchio } from "../../attrezzi/corpo/attacchi";
import { Tubo, pezzoNascente, sfera, vista, zona } from "../../attrezzi/corpo/pelle";

export interface PosaCamoscio extends PosaBase {
  /** 0 fermo sulle quattro zampe … 1 in balzo */
  balzo?: number;
  /** in balzo: 0 tutto disteso … 1 gli zoccoli raccolti sotto */
  raccolto?: number;
  /** il corpo inclinato, in radianti: − il muso in su (sale), + in giù (scende) */
  china?: number;
}
const K = { pelo: "#7c6650", scuro: "#4a3a2d", ventre: "#b39d7e", faccia: "#ece4d2", nero: "#2a211b", ink: "#2b211a", iride: "#a87a3c", iride2: "#4c3113" };

/**
 * Di masso in masso: tocca ogni punto e riparte. Da `inizio`, un balzo ogni `dura` secondi, alto `alto`.
 * Prima e dopo non c'è: `null`. A metà di ogni balzo è disteso, sul masso è raccolto.
 */
export function balzi(t: number, tocchi: readonly P[], inizio: number, dura = 0.55, alto = 120): { x: number; y: number; posa: PosaCamoscio } | null {
  const u = (t - inizio) / dura;
  const n = tocchi.length - 1;
  if (u < 0 || u >= n) return null;
  const i = Math.floor(u);
  const f = u - i;
  const [a, b] = [tocchi[i], tocchi[i + 1]];
  const verso = b[0] < a[0] ? -1 : 1;
  // resta sul masso un soffio: il tempo si stringe ai capi
  const g = lerp(f, liscio(f), 0.35);
  const sale = (4 * alto * (1 - 2 * g) - (b[1] - a[1])) / Math.max(60, Math.abs(b[0] - a[0]));
  return { x: lerp(a[0], b[0], g), y: lerp(a[1], b[1], g) - 4 * alto * g * (1 - g), posa: { balzo: 1, raccolto: Math.pow(Math.abs(2 * g - 1), 1.6), china: -Math.atan(sale) * 0.55 * Math.min(1, 10 * g * (1 - g)), yaw: verso * 1.3, testaYaw: verso * 1.25 } };
}

function camoscio(pn: Penna, { x, y, s, t }: Posto, posa: PosaCamoscio): void {
  const { c, w } = pn;
  const { yaw = 0.9, testaYaw = yaw * 0.9, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, orecchie = [0, 0], balzo = 0, raccolto = 0, china = 0, resp = Math.sin(t * 2) } = posa;
  const V = vista(x, y, s, yaw);
  const [ca, sa] = [Math.cos(china), Math.sin(china)];
  /** tutto il corpo si inclina attorno alla pancia */
  const R = (p: P): number[] => {
    const [dy, dz] = [p[1] + 130, p[2]];
    return [p[0], -130 + dy * ca + dz * sa, dz * ca - dy * sa, ...p.slice(3)];
  };
  const arco = balzo * raccolto;
  const T = [[0, -150, -80, 30], [0, -153, -52, 36], [0, -146 - 10 * arco, -8, 35 + resp * 0.5], [0, -148 - 6 * arco, 36, 38], [0, -164, 64, 31], [0, -196, 84, 21], [0, -224, 98, 18]].map((p) => R([p[0], p[1], p[2] * (1 + 0.1 * balzo * (1 - raccolto)), p[3]]));
  const CORPO = new Tubo(T, [0, -1, 0]);
  const base: Pezzo = { base: K.pelo, w, ink: K.ink, ombra: "rgb(184,160,162)", luce: [8 * s, -9 * s] };
  const pezzi: { z: number; fai: () => void }[] = [];

  // ---- le zampe: fini, dritte, lo zoccolo nero
  for (const dav of [true, false])
    for (const d of [-1, 1] as const) {
      const A = dav ? [d * 17, -136, 50] : [d * 19, -140, -58];
      const sfasa = d * 9 * balzo;
      const fermo = dav ? [d * 17, -8, 50] : [d * 18, -8, -74];
      const steso = dav ? [d * 14, -72, 142 + sfasa] : [d * 15, -58, -176 + sfasa];
      const sotto = dav ? [d * 14, -8, 34 + sfasa] : [d * 15, -8, -8 + sfasa];
      const F = R(fermo.map((v, j) => lerp(v, lerp(steso[j], sotto[j], raccolto), balzo)));
      const a = R(A);
      const mezzo = dueOssa(a, F, 66, 72, [d * 0.05, 0, dav ? 1 : -1]);
      const lontana = -d * Math.sin(yaw) + (dav ? 0.3 : -0.3) * Math.cos(yaw) < 0;
      const giunti = [[...a, dav ? 21 : 27], [...mezzo.map((v, j) => lerp(a[j], v, 0.55)), dav ? 15 : 20], [...mezzo, 9.5], [...F, 7.5]];
      const fai = (nasce: boolean) => () => {
        const Z = new Tubo(giunti, [0, 0, 1], 5);
        const o: Pezzo = { ...base, base: lontana ? mix(K.pelo, K.scuro, 0.55) : K.pelo, luce: [5 * s, -5 * s], deco: (c) => {
          // sotto il ginocchio il pelo è scuro
          zona(V, Z, 0.62, 1, () => 0, () => Math.PI * 2, 8, 12).colora(c, K.scuro, 2);
        } };
        const q = V.pro(a);
        const m = V.pro(mezzo);
        const G = Z.sagoma(V);
        if (nasce) pezzoNascente(pn, G, o, [q[0], q[1] - 6 * s], [lerp(q[0], m[0], 0.85), lerp(q[1], m[1], 0.85)]);
        else pezzo(pn, G, o);
        const giu = [F[0] - mezzo[0], F[1] - mezzo[1], F[2] - mezzo[2]];
        const l = Math.hypot(...giu) || 1;
        const P1 = F.map((v, j) => v + (giu[j] / l) * 5 + (j === 2 ? 4 : 0));
        pezzo(pn, new Forma().gusci([sfera(V, [...F, 7.5]), sfera(V, [...P1, 7])]), { base: K.nero, w: w * 0.8, ink: K.ink, forza: 0 });
      };
      pezzi.push({ z: lontana ? -50 : -20, fai: fai(false) });
      if (!lontana) pezzi.push({ z: 60 + (dav ? 1 : 0), fai: fai(true) });
    }
  // ---- la coda, corta e scura
  const laCoda = coda(pn, V, CORPO.C, new Tubo([[0, -156, -104, 9], [0, -142, -118, 8], [0, -126, -122, 4]].map(R), [0, -1, 0]).C, { ...base, base: K.nero, forza: 0.4 });
  pezzi.push({ z: -60, fai: laCoda.sotto });
  if (Math.cos(yaw) <= 0) pezzi.push({ z: 40, fai: laCoda.sopra });
  // ---- il tronco e il collo
  const tronco = (fino = 1, su = pn) => pezzo(su, CORPO.sagoma(V, new Forma(), 0, fino), { ...base, deco: (c) => {
    zona(V, CORPO, 0.12, 0.6, () => 2.35, () => Math.PI * 2 - 2.35, 18, 8).colora(c, K.ventre);
    zona(V, CORPO, 0.78, 1, () => 2.3, () => Math.PI * 2 - 2.3, 10, 8).colora(c, K.faccia);
    zona(V, CORPO, 0, 1, () => -0.2, () => 0.2, 24, 3).colora(c, K.scuro);
    // qualche pennellata di pelo
    for (const [u, a] of [[0.2, 0.9], [0.32, 1.5], [0.45, 0.8], [0.55, 1.4], [0.68, 0.9]])
      for (const d of [-1, 1]) if (V.verso(CORPO.fuori(u, a * d)) > 0.15) tratto(c, [V.pro(CORPO.pelle(u, a * d)), V.pro(CORPO.pelle(u - 0.05, a * d * 1.06))], w, "rgba(60,44,32,.5)", [0.1, 0.1]);
  } });
  pezzi.push({ z: 0, fai: () => tronco() });

  // ---- la testa
  const N = V.pro(T[6]);
  const o = { yaw: testaYaw, pitch: testaPitch + china * 0.35 + 0.12, roll: testaRoll, s: N[3] * 0.94 };
  const su = terna([0, 0, 0], o).gira([0, -14, 16]);
  const H = terna([N[0] + su[0] * o.s, N[1] + su[1] * o.s, N[2] + su[2] * o.s], o);
  const h = (a: number, b: number, z: number, r: number) => palla(H, [a, b, z], r);
  const pro = (p: P) => H.pro(p);
  const vede = (p: P) => H.gira(p)[2];
  const lon = Math.sin(testaYaw) < 0 ? -1 : 1;
  const orecchio = (d: number) => {
    const g = orecchie[d < 0 ? 0 : 1];
    pezzo(pn, new Forma().gusci([h(d * 20, -20, -10, 9), h(d * 36, -30 + g * 14, -16, 9.5), h(d * 54, -38 + g * 30, -20, 3)]), { ...base, luce: [2 * s, -3 * s], deco: (c) => {
      if (vede([d * 0.3, 0, 1]) < 0) return;
      c.fillStyle = K.faccia;
      c.fill(new Forma().gusci([h(d * 34, -28 + g * 13, -8, 5), h(d * 47, -35 + g * 26, -12, 2.4)]).p);
    } });
  };
  const corno = (d: number) => {
    const Q = [[d * 9, -26, 2], [d * 10, -48, 6], [d * 12, -70, 6], [d * 13, -82, -2], [d * 14, -80, -14], [d * 14, -70, -18]].map(pro);
    tratto(c, Q, (u) => lerp(11, 4.5, u) * s + w * 1.6, K.ink, [0.9, 0.3]);
    tratto(c, Q, (u) => lerp(11, 4, u) * s, "#3a2f28", [0.9, 0.3]);
    tratto(c, Q.slice(0, 4).map((q) => [q[0] + 1.6 * s, q[1]]), 2 * s, "rgba(214,190,160,.5)", [0.4, 0.2]);
  };
  const guarda = vede([0, 0, 1]);
  const diSpalle = guarda < 0 && Math.cos(yaw) < -0.2;
  let sagomaTesta: Forma | null = null;
  const testa = (soloCranio: boolean) => {
    for (const d of [lon, -lon]) if (vede([d, 0, -0.3]) < 0.1) orecchio(d);
    corno(lon);
    sagomaTesta = soloCranio ? new Forma().gusci([h(0, -4, -6, 28), h(0, 0, 4, 25)]) : new Forma().gusci([h(0, -4, -6, 28), h(0, 4, 22, 21), h(0, 13, 48, 14)]).gusci([h(0, 13, 48, 14), h(0, 15, 58, 11.5)]);
    // oltre il profilo il naso spunta da dietro il muso: prima lui, poi la testa
    const musetto = () => {
      pezzo(pn, new Forma().gusci([h(-5, 9, 66, 5), h(5, 9, 66, 5), h(0, 14, 67, 4)]), { base: K.nero, w: w * 0.6, ink: K.ink, forza: 0 });
      for (const d of Math.abs(Math.sin(testaYaw)) > 0.85 ? [-lon] : [-1, 1]) tratto(c, [[0, 19, 67], [d * 8, 23, 60], [d * 14, 21, 45]].map(pro), w * 1.1, K.ink, [0.7, 0.1]);
    };
    if (guarda < -0.05 && !soloCranio) musetto();
    pezzo(pn, sagomaTesta, { ...base, base: soloCranio ? K.pelo : K.faccia, luce: [5 * s, -6 * s], deco: (c) => {
      if (soloCranio) return;
      // la nuca bruna, e la fascia nera dalle corna al muso
      c.fillStyle = K.pelo;
      c.fill(new Forma().gusci([h(0, -20, -22, 25), h(0, -4, -30, 25)]).p);
      for (const d of [-1, 1]) if (vede([d * 0.85, 0, 0.5]) > 0.02) tratto(c, [[d * 15, -26, -2], [d * 25, -8, 12], [d * 20, 5, 34], [d * 12, 14, 53]].map(pro), 11 * s, K.nero, [0.7, 0.35]);
    } });
    corno(-lon);
    for (const d of [lon, -lon]) if (vede([d, 0, -0.3]) >= 0.1) orecchio(d);
    if (soloCranio) return;
    if (guarda >= -0.05) musetto();
    for (const d of [lon, -lon]) {
      const a = 0.95;
      occhio(pn, H, [d * 21, -9, 16], [Math.cos(a) * 11, 0, -d * Math.sin(a) * 11], [0, 10.5, 1], { chiuso: Math.max(chiuso, voltaOcchio(vede, d, a)), gx, gy, iride: K.iride, iride2: K.iride2, pup: 0.55, pelle: K.nero, ink: K.ink, w: w * 0.9, irr: 0.96 });
    }
  };
  // proprio di spalle il muso è di là dal collo: prima tutta la testa, poi sopra solo il cranio
  const dritto = diSpalle && guarda < -0.9;
  if (dritto) pezzi.push({ z: -90, fai: () => testa(false) });
  pezzi.push({ z: diSpalle ? 0.4 : guarda < -0.2 ? -90 : 90, fai: () => testa(dritto) });
  if (diSpalle) pezzi.push({ z: 0.5, fai: () => oltreIlDorso(pn, sagomaTesta, (su) => tronco(0.62, su)) });
  pezzi.sort((a, b) => a.z - b.z).forEach((p) => p.fai());
}
export const pupazzo: Pupazzo<PosaCamoscio> = { id: "camoscio", scala: 1.5, disegna: camoscio };
