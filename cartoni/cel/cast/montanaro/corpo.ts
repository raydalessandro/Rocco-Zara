// cartoni/cel/cast/montanaro/corpo.ts — gli animali con gli zoccoli: una razza di numeri, un corpo solo.
//
// Il passo è vero: ogni zoccolo sta a terra per sei decimi del ciclo e va all'indietro alla velocità
// della strada, quindi non scivola (la falcata è `falcata(R)`). Ordine del passo: dietro, davanti,
// dietro, davanti. Lo usano montanaro, stambecco, mulo e giurato.
import type { Appoggio, Occhio, Penna, Posto } from "../../motore/contratti";
import { Forma, type Pezzo, occhio, pezzo, tratto } from "../../motore/inchiostro";
import { type P, TAU, type Terna, clamp, lerp, liscio, mix, palla, terna } from "../../motore/numeri";
import { affiora, cambio, daOcchio, passa, ternaNelSet, velo } from "../../motore/passaggio";
import { dueOssa } from "../lince/cranio";
import { coda as codaDi, inVista, oltreIlDorso, voltaOcchio } from "../../attrezzi/corpo/attacchi";
import { Tubo, type Vista, pezzoNascente, sfera, vista, zona } from "../../attrezzi/corpo/pelle";
import type { PosaZoccoli } from "./posa";

export interface RazzaZoccoli {
  scala: number;
  pelo: string;
  /** le zampe dal ginocchio in giù */
  calze: string;
  ventre: string;
  faccia: string;
  muso: string;
  naso: string;
  zoccolo: string;
  ink: string;
  iride: string;
  iride2: string;
  pup: number;
  /** la pupilla coricata, da capra */
  capra?: boolean;
  /** le palpebre pesanti: quanto l'occhio è già chiuso */
  palpebra: number;
  occhio: number;
  /** quanto è alto alla spalla, lungo di tronco, grosso, e lo spessore delle zampe */
  gamba: number;
  lungo: number;
  grosso: number;
  zampa: number;
  /** quanto sono grosse spalla e coscia rispetto alla mole (1): meno, per chi ha zampe a colonna */
  coscia?: number;
  /** collo: lungo, grosso, e quanto pende in avanti (radianti dalla verticale) */
  collo: number;
  colloGrosso: number;
  colloVia: number;
  testa: number;
  musoLungo: number;
  orecchio: number;
  /** lo zoccolo è spaccato in due (non nel mulo) */
  spaccato: boolean;
  /** quanto il collo si raddrizza a metà strada (0,22): tanto nel dromedario */
  colloPiega?: number;
  /** le spalle più alte della groppa */
  garrese?: number;
  /** la zampa tonda da elefante, con le unghie di questo colore, al posto dello zoccolo */
  unghioni?: string;
  /** altre masse nella sagoma del tronco: la gobba */
  sagoma?(F: Forma, b: Banco): void;
  /** una testa tutta sua, al posto di quella col muso lungo */
  testaSua?(b: Banco, H: Terna, soloCranio: boolean): Forma;
  coda: "corta" | "ciuffo" | "lunga";
  /** sul tronco: macchie, segni, il pelo consumato */
  mantello?(c: CanvasRenderingContext2D, b: Banco): void;
  /** dietro e davanti alla testa: corna, criniera. `d`: 1 sinistra, −1 destra */
  corno?(pn: Penna, H: Terna, w: number, d: number, occhio?: Occhio): void;
  /** sul muso, dopo il colore: fasce, macchie */
  segni?(c: CanvasRenderingContext2D, H: Terna, w: number, occhio?: Occhio): void;
  /** sotto il mento */
  barba?(pn: Penna, H: Terna, w: number): void;
  /** cose addosso: basto, criniera */
  addosso?(b: Banco): void;
  /** ai polsi davanti: `p` il polso, `giu` verso lo zoccolo, tutto nel corpo */
  polso?(b: Banco, p: number[], giu: number[], d: number): void;
  /** per il gesto dello zoccolo sulle corna: il punto, nella testa */
  segnoTesta?: (posa: PosaZoccoli, d: number) => P | null;
}

export interface Banco {
  pn: Penna;
  V: Vista;
  CORPO: Tubo;
  R: (p: P) => number[];
  posa: PosaZoccoli;
  t: number;
  pezzi: { z: number; fai: () => void }[];
  /** vista di schiena: quello che sta sul collo va prima della testa (z 0.2) */
  diSpalle?: boolean;
}

const APRE = 0.27;
const TERRA = 0.6;
/** La parte che si vede di un giro attorno al tronco (un collare), da un capo all'altro. Visto di testa, solo il davanti. */
export function giroCollo({ V, CORPO }: Pick<Banco, "V" | "CORPO">, u: number, fuori = 1): P[] {
  const v = (a: number) => V.verso(CORPO.fuori(u, a));
  const giri = [...Array(48)].map((_, i) => (i / 48) * TAU);
  // chi ci viene incontro mostrerebbe l'anello intero: si vede solo la metà che pende sul petto
  const incontro = V.verso([0, 0, 1]) > 0.8;
  const c = incontro ? Math.PI : giri.reduce((m, a) => (v(a) > v(m) ? a : m), Math.PI);
  const davanti = Math.abs(c - Math.PI) < 2;
  const largo = incontro ? 1.25 : 2.2;
  return [...Array(49)].map((_, i) => c - Math.PI + (i / 48) * TAU).filter((a) => (incontro || v(a) > -0.08) && (!davanti || Math.abs(a - Math.PI) < largo) && inVista(V, CORPO.C, CORPO.pelle(u, a, 1), 5)).map((a) => V.pro(CORPO.pelle(u, a, fuori)));
}

/** Pixel di strada per un ciclo del passo, di profilo. */
export const falcata = (R: RazzaZoccoli): number => ((2 * APRE * R.gamba) / TERRA) * R.scala;

/** Le quattro zampe, nell'ordine in cui si disegnano: davanti? e da che lato (1 la sua sinistra). */
const ZAMPE = [[true, -1], [true, 1], [false, -1], [false, 1]] as const;
/** Dove posa ogni zampa (il centro dello zoccolo, nel corpo; la terra è y = 0), senza il gesto di `zoccoloA`. */
function dovePosa(posa: PosaZoccoli, K: RazzaZoccoli): number[][] {
  const { yaw = 0.7, passo = 0, ampiezza = 1, accucciato = 0, spinge = 0, inchino = 0 } = posa;
  const [G, L, g] = [K.gamba, K.lungo, K.grosso];
  const cammina = passo ? ampiezza * (1 - accucciato) : 0;
  const vicina = posa.occhio?.mano ?? (yaw > 0 ? -1 : 1);
  return ZAMPE.map(([dav, d]) => {
    const f0 = passo / TAU + (dav ? 0.25 : 0) + (d > 0 ? 0 : 0.5);
    const f = f0 - Math.floor(f0);
    const passoZ = f < TERRA ? lerp(APRE, -APRE, f / TERRA) : lerp(-APRE, APRE, liscio((f - TERRA) / (1 - TERRA)));
    const alza = f < TERRA ? 0 : Math.sin(((f - TERRA) / (1 - TERRA)) * Math.PI);
    const riposo = dav ? [d * 18 * g, -8, 0.78 * L] : [d * 20 * g, -8, -1.14 * L];
    let F = [riposo[0] * lerp(1, 0.8, cammina), riposo[1] - cammina * alza * (dav ? 0.2 : 0.15) * G, riposo[2] + cammina * passoZ * G - spinge * (dav ? 0.42 : 0.3) * G * (dav ? -1 : -0.6)];
    if (dav && inchino > 0) F = F.map((v, j) => lerp(v, (d === vicina ? [d * 17 * g, -8, 1.5 * L] : [d * 19 * g, -8, 0.42 * L])[j], inchino));
    F = F.map((v, j) => lerp(v, (dav ? [d * 26 * g, -9, 1.05 * L] : [d * 34 * g, -9, -0.55 * L])[j], accucciato));
    // dove la vuole il terreno (`piante`)
    const via = posa.piante?.[`${dav ? "a" : "d"}${d > 0 ? "s" : "d"}`];
    return via ? [F[0] + via[0], F[1] + via[1], F[2] + via[2]] : F;
  });
}
/** Dove tocca terra uno con gli zoccoli: le quattro suole, e il ventre quando sta giù. Per gli `appoggi.ts`. */
export function appoggiZoccoli({ x, y, s }: Posto, posa: PosaZoccoli, K: RazzaZoccoli): Appoggio[] {
  const V = vista(x, y, s, posa.yaw ?? 0.7, posa.occhio);
  const r = 8.4 * K.zampa;
  // la suola, come è disegnata: chi ha la zampa grossa la preme sotto lo zero
  const suola = K.unghioni ? r - 8 : 3 * K.zampa + r * (K.spaccato ? 0.78 : 1.05) - 8;
  const vicina = posa.occhio?.mano ?? ((posa.yaw ?? 0.7) > 0 ? -1 : 1);
  const out: Appoggio[] = dovePosa(posa, K).map((F, n) => {
    const [dav, d] = ZAMPE[n];
    const gesto = dav && d === vicina ? clamp(posa.zoccoloSu ?? (posa.zoccoloA ? 1 : 0)) : 0;
    const G = posa.zoccoloA && gesto > 0 ? F.map((v, j) => lerp(v, posa.zoccoloA![j], gesto)) : F;
    // senza un punto suo, il gesto porta lo zoccolo al muso
    const vera = -9 - G[1] + (posa.zoccoloA ? 0 : gesto * 40);
    const alta = Math.max(0, vera);
    const q = V.pro([G[0], suola, G[2]]);
    return { zampa: `${dav ? "a" : "d"}${d > 0 ? "s" : "d"}`, x: q[0], y: q[1], r: r * 1.45 * q[3], carico: clamp(1 - alta / 14), alta: vera * q[3] };
  });
  const giu = clamp(posa.accucciato ?? 0);
  if (giu > 0.05) for (const z of [0.45, -0.25, -0.95]) {
    const q = V.pro([0, 0, z * K.lungo]);
    out.push({ x: q[0], y: q[1], r: 36 * K.grosso * q[3], carico: 0.7 * giu * giu });
  }
  return out;
}

/** Il tronco e il collo, un tubo solo: le palle dalla groppa alla nuca, e come il corpo porta le altre cose. */
function busto(posa: PosaZoccoli, K: RazzaZoccoli, t: number) {
  const { passo = 0, ampiezza = 1, collo = 0, accucciato = 0, spinge = 0, inchino = 0, resp = Math.sin(t * 2) } = posa;
  const china = (posa.china ?? 0) - 0.16 * spinge + 0.24 * inchino;
  const cammina = passo ? ampiezza * (1 - accucciato) : 0;
  const [G, L, g] = [K.gamba, K.lungo, K.grosso];
  const giu = accucciato * (G - 26 * g);
  const mola = cammina * Math.sin(2 * passo) * 2.2 - giu + spinge * -10;
  const [ca, sa] = [Math.cos(china), Math.sin(china)];
  const R = (p: P): number[] => {
    const [dy, dz] = [p[1] + G, p[2]];
    return [p[0], -G - mola + dy * ca + dz * sa, dz * ca - dy * sa, ...p.slice(3)];
  };
  const Y = -G - 14 * g;
  const gar = K.garrese ?? 0;
  const base = [0, Y - 14 * g - gar, 1.02 * L] as const;
  const abbassa = clamp(-collo + 0.45 * inchino);
  const via = lerp(K.colloVia - 0.28 * clamp(collo), 2.15, abbassa) + 0.3 * spinge + cammina * Math.sin(2 * passo + 0.6) * 0.025;
  const via2 = via - (K.colloPiega ?? 0.22) * (1 - abbassa);
  const N1 = [0, base[1] - Math.cos(via) * K.collo * 0.5, base[2] + Math.sin(via) * K.collo * 0.5];
  const N2 = [0, N1[1] - Math.cos(via2) * K.collo * 0.5, N1[2] + Math.sin(via2) * K.collo * 0.5];
  const T = [[0, Y, -1.33 * L, 28 * g], [0, Y - 3, -0.9 * L, 36 * g], [0, Y + 5 * g, -0.12 * L, 37 * g + resp * 0.6], [0, Y + 3 * g - gar, 0.6 * L, 39 * g + gar * 0.35], [...base, 31 * g * K.colloGrosso], [...N1, 23 * g * K.colloGrosso], [...N2, 19 * g * K.colloGrosso]].map(R);
  return { china, cammina, giu, mola, abbassa, R, Y, T };
}
/** Dove comincia una zampa, nel tronco. */
const attacco = (K: RazzaZoccoli, Y: number, dav: boolean, d: number): P => (dav ? [d * 19 * K.grosso, Y + 16 * K.grosso, 0.72 * K.lungo] : [d * 21 * K.grosso, Y + 10 * K.grosso, -1.0 * K.lungo]);
/** Il corpo a catene di palle [x, y, z, raggio], per chi ne vuole l'ombra: il tronco, la testa col muso, le quattro zampe. */
export function ossaZoccoli(posa: PosaZoccoli, K: RazzaZoccoli, t: number): number[][][] {
  const { R, Y, T } = busto(posa, K, t);
  const g = K.grosso;
  const nuca = T[6];
  const a = (posa.testaYaw ?? posa.yaw ?? 0) - (posa.yaw ?? 0);
  const avanti = (l: number, giu: number, r: number) => [nuca[0] + Math.sin(a) * l * K.testa, nuca[1] + giu * K.testa, nuca[2] + Math.cos(a) * l * K.testa, r * K.testa];
  const giu = 34 * Math.sin(0.4 + (posa.testaPitch ?? 0));
  const posate = dovePosa(posa, K);
  return [
    T,
    [avanti(10, -8, 24), avanti(38, giu, 15)],
    ...ZAMPE.map(([dav, d], n) => {
      const A = R(attacco(K, Y, dav, d));
      const F = posate[n];
      return [[...A, 24 * g], [...F.map((v, j) => lerp(A[j], v, 0.5)), 13 * g], [...F, 8.4 * K.zampa]];
    }),
  ];
}
export function zoccoli(pn: Penna, { x, y, s, t }: Posto, posa: PosaZoccoli, K: RazzaZoccoli): void {
  const { c, w } = pn;
  const { yaw = 0.7, testaYaw = yaw * 0.9, testaPitch = 0, testaRoll = 0, chiuso = 0, gx = 0, gy = 0, orecchie = [0, 0], passo = 0, ampiezza = 1, collo = 0, accucciato = 0, spinge = 0, bocca = 0, triste = 0, rabbia = 0, sorpresa = 0, felice = 0, sorriso = 0, bagnato = 0, inchino = 0, resp = Math.sin(t * 2) } = posa;
  const { china, cammina, giu, mola, abbassa, R, Y, T } = busto(posa, K, t);
  const bagna = (k: string) => mix(k, "#3f352c", 0.3 * bagnato);
  const pelo = bagna(K.pelo);
  const calze = bagna(K.calze);
  const { occhio: set } = posa;
  const V = vista(x, y, s, yaw, set);
  const G = K.gamba;
  const L = K.lungo;
  const g = K.grosso;

  // ---- il tronco e il collo
  const CORPO = new Tubo(T, [0, -1, 0]);
  const col: Pezzo = { base: pelo, w, ink: K.ink, ombra: "rgb(188,164,164)", luce: [9 * s, -10 * s] };
  const pezzi: Banco["pezzi"] = [];
  const b: Banco = { pn, V, CORPO, R, posa, t, pezzi };
  const yawVisto = yaw + daOcchio(set).yaw;
  const cosY = Math.cos(yawVisto);
  const sinY = Math.sin(yawVisto);

  // ---- la testa: serve prima delle zampe, per il gesto
  const N = V.pro(T[6]);
  const NS = N[3] * K.testa;
  const o = { yaw: testaYaw, pitch: testaPitch + china * 0.35 + 0.16 + 0.35 * abbassa + 0.14 * triste, roll: testaRoll, s: NS };
  const su = terna([0, 0, 0], o).gira([0, -15, 14]);
  const nuca = terna([0, 0, 0], { yaw }).gira(T[6]);
  const H = set ? ternaNelSet(set, { x, y, s }, su.map((v, j) => nuca[j] + v * K.testa), o, K.testa) : terna([N[0] + su[0] * NS, N[1] + su[1] * NS, N[2] + su[2] * NS], o);

  // di spalle la testa sta di là dal collo, a meno che non sia giù a terra
  const guarda = H.gira([0, 0, 1])[2];
  const diSpalle = !set && guarda < 0.3 && cosY < -0.3 && abbassa < 0.4;
  b.diSpalle = diSpalle;
  let sagomaTesta: Forma | null = null;

  // ---- le zampe
  const vicina = set?.mano ?? (yaw > 0 ? -1 : 1);
  const fine = K.zampa;
  const posate = dovePosa(posa, K);
  for (const [n, [dav, d]] of ZAMPE.entries()) {
      const A = R(attacco(K, Y, dav, d));
      let F = posate[n];
      const alto = dav && d === vicina ? clamp(posa.zoccoloSu ?? (posa.zoccoloA ? 1 : 0)) : 0;
      let meta: P | undefined = posa.zoccoloA;
      const suTesta = K.segnoTesta?.(posa, vicina);
      if (alto > 0 && suTesta) {
        // il punto del corno, riportato nello spazio del corpo: la zampa ci va davvero, in avanti
        const q = terna([0, 0, 0], o).gira(suTesta).map((v, j) => nuca[j] + (su[j] * NS + v * NS) / N[3]);
        meta = [0, 1, 2].map((j) => {
          const asse = terna([0, 0, 0], { yaw }).gira([0, 1, 2].map((k) => (k === j ? 1 : 0)));
          return q[0] * asse[0] + q[1] * asse[1] + q[2] * asse[2];
        });
      }
      if (meta && alto > 0) F = F.map((v, j) => lerp(v, meta![j], alto) + (j === 2 ? Math.sin(Math.PI * alto) * 14 : 0));
      // a riposo la zampa è quasi dritta
      const lz = ((Math.abs(Y) - 8) * 0.5 - (dav ? 8 : 5) * g) * (dav ? 1.02 : 1.05);
      // lo zoccolo portato alle corna: il gomito pende in giù e l'avambraccio sale, accanto al collo
      const alCorno = suTesta ? alto : 0;
      const osso = lz * lerp(1, 1.06, alCorno);
      // la zampa ha la sua lunghezza: se il segno è più lontano, lo zoccolo si ferma dove arriva
      if (alCorno > 0) {
        const troppo = Math.hypot(F[0] - A[0], F[1] - A[1], F[2] - A[2]) / (osso * 1.86);
        if (troppo > 1) F = F.map((v, j) => A[j] + (v - A[j]) / lerp(1, troppo, alCorno));
      }
      const mezzo = dueOssa(A, F, osso, osso, [d * (0.05 + (dav ? 0.6 : 0.36) * accucciato + 0.1 * alCorno), 1.6 * alCorno, dav ? lerp(1, 0.25, alCorno) : -1]);
      /** quanto sta dalla nostra parte del tronco, 0…1 */
      const qua = cambio(-d * sinY + (dav ? 0.35 : -0.35) * cosY, -0.08, 0.08, 0, set);
      // il garretto: dietro la zampa fa la sua zeta
      const cos = mezzo.map((v, j) => lerp(A[j], v, 0.5) + (j === 2 && !dav ? 9 * g : 0));
      const giunti = [[...A, (dav ? 22 : 29) * g * (K.coscia ?? 1)], [...cos, (dav ? 15.5 : 21) * g * (K.coscia ?? 1) * lerp(1, fine, 0.4)], [...mezzo, 10 * fine], [...F.map((v, j) => lerp(mezzo[j], v, 0.55)), 7.4 * fine], [...F, 8.4 * fine]];
      const verso = [F[0] - mezzo[0], F[1] - mezzo[1], F[2] - mezzo[2]];
      const l = Math.hypot(...verso) || 1;
      const giuU = verso.map((v) => v / l);
      const fai = (nasce: boolean, su = pn) => () => {
        const pn = su;
        const { c } = pn;
        const Z = new Tubo(giunti, [0, 0, 1], 5);
        const oo: Pezzo = { ...col, base: qua < 1 ? mix(pelo, calze, 0.45 * (1 - qua)) : pelo, luce: [5 * s, -5 * s], deco: (c) => {
          zona(V, Z, 0.55, 1, () => 0, () => TAU, 8, 12).colora(c, qua < 1 ? mix(calze, K.ink, 0.2 * (1 - qua)) : calze, 2);
        } };
        const q = V.pro(A);
        const m = V.pro(mezzo);
        const S = Z.sagoma(V);
        // piegata sotto di sé: il ginocchio non è un tondo appoggiato sul fianco, affiora scendendo
        const alta = Math.min(q[1], m[1]) - giunti[0][3] * s;
        if (nasce && accucciato >= 0.6) pezzoNascente(pn, S, oo, [q[0], lerp(alta, V.pro(F)[1], 0.3)], [q[0], lerp(alta, V.pro(F)[1], 0.95)]);
        else if (nasce) pezzoNascente(pn, S, oo, [q[0], q[1] - 6 * s], [lerp(q[0], m[0], lerp(0.8, 0.45, alCorno)), lerp(q[1], m[1], lerp(0.8, 0.45, alCorno))]);
        else pezzo(pn, S, oo);
        // piegata del tutto, l'avambraccio torna su davanti al braccio: è un pezzo suo, che nasce dal gomito
        const torna = nasce ? clamp((alCorno - 0.35) / 0.3) : 0;
        if (torna > 0) {
          const f = V.pro(F);
          const AV = new Tubo([[...mezzo, 11.5 * fine], [...F.map((v, j) => lerp(mezzo[j], v, 0.5)), 8.6 * fine], [...F, 8.4 * fine]], [0, 0, 1], 5);
          velo(pn, torna, (pn) => pezzoNascente(pn, AV.sagoma(V), { ...oo, base: calze, deco: undefined }, [m[0], m[1]], [lerp(m[0], f[0], 0.35), lerp(m[1], f[1], 0.35)]));
        }
        // di spalle lo zoccolo di dietro sta sotto di sé, dall'altra parte della coscia
        if (nasce && !dav && accucciato >= 0.6 && cosY < -0.3) return;
        // lo zoccolo: a terra è piatto
        const r = 8.4 * fine;
        const piatto = 1 - clamp(alto + accucciato);
        const Pz = [0, 1, 2].map((j) => F[j] + lerp(giuU[j] * 7, [0, 3, 6][j], piatto) * fine);
        const zoc = (dx: number) => new Forma().gusci([sfera(V, [F[0] + dx, F[1], F[2], r * (K.spaccato ? 0.8 : 1)]), sfera(V, [Pz[0] + dx, Pz[1], Pz[2], r * (K.spaccato ? 0.78 : 1.05)])]);
        if (K.unghioni) {
          const q = sfera(V, [F[0], F[1] + 1, F[2] + 3, r * 1.04]);
          for (const k of [-0.75, 0, 0.75]) {
            const n = [Math.sin(k) , 0, Math.cos(k)];
            const v = V.verso(n);
            if (v < 0.1) continue;
            const e = V.pro([F[0] + n[0] * r * 0.98, F[1] + 2, F[2] + 3 + n[2] * r * 0.98]);
            c.fillStyle = K.ink;
            c.beginPath();
            c.ellipse(e[0], e[1], q[2] * 0.25 * v + w * 0.7, q[2] * 0.23 + w * 0.7, 0, 0, TAU);
            c.fill();
            c.fillStyle = K.unghioni;
            c.beginPath();
            c.ellipse(e[0], e[1], q[2] * 0.25 * v, q[2] * 0.23, 0, 0, TAU);
            c.fill();
          }
        } else for (const dx of K.spaccato ? [(-r * 0.42) * Math.sign(cosY || 1), r * 0.42 * Math.sign(cosY || 1)] : [0]) pezzo(pn, zoc(dx), { base: K.zoccolo, w: w * 0.8, ink: K.ink, forza: 0.4, luce: [2 * s, -2 * s] });
        if (dav) K.polso?.(b, [0, 1, 2].map((j) => lerp(mezzo[j], F[j], 0.62)), giuU, d);
      };
      const aria = alto > 0.15;
      pezzi.push({ z: qua < 0.5 ? -50 - (dav ? 0 : 1) : -20, fai: fai(false) });
      if (qua > 0) pezzi.push({ z: accucciato >= 0.6 ? 58 : aria ? 99 : 60 + (dav ? 1 : 0), fai: () => velo(pn, qua, (pn) => fai(true, pn)()) });
    }

  // ---- la coda
  const dond = Math.sin(t * 1.3) * 5 + cammina * Math.sin(passo) * 5;
  const ritta = K.coda === "corta" ? [[0, Y - 8, -1.6 * L, 9], [0, Y + 6, -1.76 * L, 7], [0, Y + 20, -1.8 * L, 3]] : K.coda === "ciuffo" ? [[0, Y - 6, -1.62 * L, 10], [0, Y + 6, -1.74 * L, 11], [0, Y + 16, -1.74 * L, 5]] : [[0, Y - 8 * g, -1.62 * L, 9 * g], [dond * 0.4, Y + 22 * g, -1.86 * L, 5.5 * g], [dond, Y + 60 * g, -1.9 * L, 10.5 * g], [dond * 1.3, Y + 92 * g, -1.88 * L, 4 * g]];
  // da seduto la lunga si posa: a terra, distesa dal lato che si vede; e comunque mai sotto terra
  const seduta = K.coda === "lunga" ? liscio(accucciato) : 0;
  const stesa = [ritta[0], [vicina * 9 * g, -giu - 24 * g, -1.98 * L, 8 * g], [vicina * 30 * g, -giu - 9 * g, -2.08 * L, 10 * g], [vicina * (58 * g + dond * 0.3), -giu - 5 * g, -1.9 * L, 4 * g]];
  const co = ritta.map((q, n) => q.map((v, k) => (K.coda === "lunga" ? lerp(v, stesa[n][k], seduta) : v))).map((q) => [q[0], Math.min(q[1], -giu - q[3] * 0.8), q[2], q[3]]);
  const colCoda: Pezzo = { ...col, base: K.coda === "ciuffo" ? K.ventre : calze, forza: 0.5, luce: [3 * s, -3 * s] };
  if (set) {
    const codaDavanti = passa(cambio(-cosY, -0.04, 0.12, 0, set));
    const coda = (pn: Penna) => pezzo(pn, new Forma().arto(co.map((p) => sfera(V, R(p)))), colCoda);
    if (codaDavanti.dietro) pezzi.push({ z: -60, fai: () => coda(pn) });
    if (codaDavanti.sopra > 0) pezzi.push({ z: 66, fai: () => velo(pn, codaDavanti.sopra, coda) });
  } else {
    const laCoda = codaDi(pn, V, CORPO.C, new Tubo(co.map(R), [0, -1, 0]).C, colCoda);
    pezzi.push({ z: -60, fai: laCoda.sotto });
    if (cosY <= 0) pezzi.push({ z: 66, fai: laCoda.sopra });
  }

  // ---- il tronco
  const tronco = (fino = 1, su = pn) => {
    const F = CORPO.sagoma(V, new Forma(), 0, fino);
    K.sagoma?.(F, b);
    pezzo(su, F, { ...col, deco: (c) => {
    zona(V, CORPO, 0.1, 0.62, () => 2.3, () => TAU - 2.3, 18, 8).colora(c, bagna(K.ventre));
    for (const [u, a] of [[0.12, 0.8], [0.2, 1.3], [0.32, 0.7], [0.36, 1.5], [0.48, 1.0], [0.58, 1.5], [0.68, 0.9]])
      for (const d of [-1, 1]) tratto(c, [V.pro(CORPO.pelle(u, a * d)), V.pro(CORPO.pelle(u - 0.045, a * d * 1.07))], w * cambio(V.verso(CORPO.fuori(u, a * d)), 0.1, 0.4, 0.15, set), "rgba(50,38,30,.4)", [0.1, 0.1]);
    } });
  };
  pezzi.push({ z: 0, fai: () => tronco() });
  // segni e pelo sopra le spalle, dopo le zampe
  const mantello = ({ c } = pn) => {
    if (!K.mantello) return;
    c.save();
    c.clip(CORPO.sagoma(V).p);
    K.mantello(c, b);
    c.restore();
  };
  pezzi.push({ z: diSpalle ? 0.1 : 70, fai: () => mantello() });
  K.addosso?.(b);
  // di fronte il collo sta davanti a quello che porta in groppa
  if (K.addosso && cosY > 0.3) pezzi.push({ z: 73, fai: () => {
    const S = CORPO.sagoma(V, new Forma(), 0.66, 1);
    const [p0, p1] = [V.pro(CORPO.centro(0.66)), V.pro(CORPO.centro(0.8))];
    pezzoNascente(pn, S, col, [p0[0], p0[1]], [p1[0], p1[1]]);
    if (!K.mantello) return;
    c.save();
    c.clip(S.p);
    K.mantello(c, b);
    c.restore();
  } });

  // ---- la testa
  const m = K.musoLungo;
  const h = (a: number, q: number, z: number, r: number) => palla(H, [a, q, z], r);
  const pro = (p: P) => H.pro(p);
  const vede = (p: P) => H.gira(p)[2];
  const diLato = set ? -vede([1, 0, 0]) : Math.sin(testaYaw);
  const lon = diLato < 0 ? -1 : 1;
  const E = K.orecchio;
  const orecchio = (pn: Penna, d: number) => {
    const gi = orecchie[d < 0 ? 0 : 1] + 0.45 * triste;
    const ap = E > 1.4 ? 0.55 : 1; // le orecchie lunghe stanno ritte
    const Q = [[d * 19, -21, -10, 9], [d * (19 + 17 * ap * E), -21 - (E > 1.4 ? 26 : 11) * E * (1 - gi * 0.9) , -16, 9.5 * lerp(1, E, 0.45)], [d * (19 + 34 * ap * E), -21 - (E > 1.4 ? 50 : 18) * E * (1 - gi * 1.3), -20, 3]] as const;
    pezzo(pn, new Forma().arto(Q.map((q) => h(q[0], q[1], q[2], q[3]))), { ...col, luce: [2 * s, -3 * s], deco: (c) => {
      const dentro = cambio(vede([d * 0.3, 0, 1]), 0, 0.3, 0, set);
      if (!dentro) return;
      c.globalAlpha *= dentro;
      c.fillStyle = mix(K.muso, "#c98f7c", 0.35);
      c.fill(new Forma().gusci([h(lerp(Q[0][0], Q[1][0], 0.7), lerp(Q[0][1], Q[1][1], 0.7), -7, 4.6), h(Q[1][0], Q[1][1], -8, 5.4 * lerp(1, E, 0.45)), h(lerp(Q[1][0], Q[2][0], 0.75), lerp(Q[1][1], Q[2][1], 0.75), -12, 2)]).p);
    } });
  };
  const dietro = guarda < -0.25;
  const [mx, mz] = [14 * lerp(1, m, 0.5), 48 * m];
  // oltre il profilo il naso spunta da dietro il muso: prima lui, poi la testa
  const musettoDavanti = passa(cambio(guarda, -0.12, 0.06, -0.05, set));
  const musetto = (pn: Penna) => {
    pezzo(pn, new Forma().gusci([h(-5.5, 9, mz + 18, 5), h(5.5, 9, mz + 18, 5), h(0, 14, mz + 19, 4)]), { base: K.naso, w: w * 0.6, ink: K.ink, forza: 0 });
    const so = sorriso - 0.7 * triste;
    for (const d of !set && Math.abs(diLato) > 0.85 ? [-lon] : [-1, 1]) tratto(pn.c, [[0, 20, mz + 19], [d * 8, 24, mz + 12], [d * mx, 21 - so * 5, mz - 4], [d * mx * 1.08, 18 - so * 9, mz - 14]].map(pro), w * 1.1 * (set && d === lon ? 1 - affiora(Math.abs(diLato), 0.7, 0.92) : 1), K.ink, [0.7, 0.1]);
  };
  // sul set la barba pende sempre da dietro il mento: davanti al muso, di fronte e di tre quarti, pare un secondo naso
  const barbaDavanti = passa(set ? 0 : guarda >= -0.25 ? 1 : 0);
  // sul set corno e orecchio di un lato passano davanti alla testa insieme; nelle scene di sempre ognuno ha la sua soglia
  const lati = [lon, -lon].map((d) => {
    const v = vede([d, 0, -0.3]);
    const insieme = affiora(v, 0, 0.16);
    return { d, orecchio: passa(set ? insieme : v >= 0.1 ? 1 : 0), corno: passa(set ? insieme : guarda < 0.15 || (d === -lon && guarda <= 0.75) ? 1 : 0) };
  });
  const testa = (pn: Penna, soloCranio = false) => {
    const { c } = pn;
    sagomaTesta = soloCranio ? new Forma().gusci([h(0, -4, -6, 28), h(0, 0, 4, 25)]) : new Forma().gusci([h(0, -4, -6, 28), h(0, 4, 22 * m, 21.5), h(0, 13, mz, mx)]).gusci([h(0, 13, mz, mx), h(0, 15, mz + 10, mx * 0.84)]);
    if (K.testaSua) return void (sagomaTesta = K.testaSua({ ...b, pn }, H, soloCranio));
    for (const l of lati) if (l.orecchio.dietro) orecchio(pn, l.d);
    if (K.corno) for (const l of lati) if (l.corno.dietro) K.corno(pn, H, w, l.d, set);
    if (barbaDavanti.dietro && !soloCranio) K.barba?.(pn, H, w);
    if (bocca > 0.05) pezzo(pn, new Forma().gusci([h(0, 14, 20 * m, 13), h(0, 19 + bocca * 15, mz * 0.98, 8.5)]), { ...col, base: K.muso, luce: [3 * s, -3 * s], deco: (c) => {
      c.fillStyle = "#7a3a34";
      c.fill(new Forma().gusci([h(0, 16 + bocca * 5, mz * 0.6, 8), h(0, 17 + bocca * 7, mz * 1.04, 7.5)]).p);
    } });
    if (musettoDavanti.dietro && !soloCranio) musetto(pn);
    pezzo(pn, sagomaTesta!, { ...col, base: K.faccia, luce: [5 * s, -6 * s], deco: (c) => {
      c.fillStyle = pelo;
      c.fill(new Forma().gusci([h(0, -20, -22, 25), h(0, -4, -32, 27), h(0, 14, -26, 22)]).p);
      c.fillStyle = K.muso;
      if (!soloCranio) c.fill(new Forma().gusci([h(0, 16, mz * 0.98, mx * 1.02), h(0, 18, mz + 12, mx)]).p);
      K.segni?.(c, H, w, set);
    } });
    velo(pn, barbaDavanti.sopra, (pn) => K.barba?.(pn, H, w));
    for (const l of lati) velo(pn, l.corno.sopra, (pn) => K.corno?.(pn, H, w, l.d, set));
    for (const l of lati) velo(pn, l.orecchio.sopra, (pn) => orecchio(pn, l.d));
    if (soloCranio) return;
    velo(pn, musettoDavanti.sopra, musetto);
    for (const d of [lon, -lon]) {
      const a = 0.95;
      const r = 11.5 * K.occhio * (1 + 0.12 * sorpresa);
      const p = [d * 21.5, -9, 14];
      const [U, W] = [[Math.cos(a) * r, d * -1.5 * triste, -d * Math.sin(a) * r], [0, r * 0.94, 1]];
      const chiu = Math.max(chiuso, K.palpebra * (1 - sorpresa) + 0.12 * triste, voltaOcchio(vede, d, a));
      const n = vede([U[1] * W[2] - U[2] * W[1], U[2] * W[0] - U[0] * W[2], U[0] * W[1] - U[1] * W[0]].map((v) => v / (r * r)));
      velo(pn, set ? affiora(n, 0.1, 0.3) : 1, (pn) => occhio(pn, H, p, U, W, { chiuso: chiu, gx, gy, iride: K.iride, iride2: K.iride2, pup: K.capra ? 0.12 : (posa.pup ?? K.pup), pelle: K.faccia, ink: K.ink, w: w * 0.95, irr: 0.96, rabbia: rabbia - 1.1 * triste, felice }));
      if (K.capra && chiu < 0.75 && n > 0.15) {
        const Q = [...Array(24)].map((_, i) => {
          const [ca, sb] = [Math.cos((i / 24) * TAU), Math.sin((i / 24) * TAU)];
          const [e, v] = [gx * 0.3 + 0.52 * Math.sign(ca) * Math.pow(Math.abs(ca), 0.6), gy * 0.24 + 0.14 + 0.17 * Math.sign(sb) * Math.pow(Math.abs(sb), 0.6)];
          return pro([0, 1, 2].map((j) => p[j] + U[j] * e + W[j] * v));
        });
        c.fillStyle = "#1d1613";
        c.beginPath();
        Q.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
        c.fill();
      }
    }
  };
  if (set) {
    const testaDavanti = passa(Math.min(affiora(guarda, -0.4, -0.1), Math.max(affiora(cosY, -0.42, -0.18), affiora(guarda, 0.15, 0.45))));
    if (testaDavanti.dietro) pezzi.push({ z: -90, fai: () => testa(pn) });
    if (testaDavanti.sopra > 0) pezzi.push({ z: 90, fai: () => velo(pn, testaDavanti.sopra, testa) });
  } else pezzi.push({ z: diSpalle ? 0.4 : dietro || (cosY < -0.3 && guarda < 0.3) ? -90 : 90, fai: () => testa(pn, diSpalle && guarda < -0.9) });
  if (diSpalle) pezzi.push({ z: 0.5, fai: () => {
    // chi ha la gobba: copre anche il collo, che le sta dietro
    if (K.sagoma) CORPO.sagoma(V, sagomaTesta!, 0.76, 1);
    oltreIlDorso(pn, sagomaTesta, (su) => (tronco(0.62, su), mantello(su)));
  } });
  // proprio di spalle il muso è di là dal collo: prima tutta la testa, poi sopra solo il cranio
  if (diSpalle && guarda < -0.9) pezzi.push({ z: -90, fai: () => testa(pn) });
  pezzi.sort((p, q) => p.z - q.z).forEach((p) => p.fai());
}
