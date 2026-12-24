// cartoni/cel/recitazione/index.ts — dà vita ai volti di chi parla e di chi ascolta. Puro.
//
//   export const regia: Regia = recita({ …la regia di prima… });
//
// Avvolge una regia e ritocca solo la posa dal collo in su, e il respiro. Quello che la regia ha
// deciso resta: qui si somma il poco che c'è fra una decisione e l'altra. Tre strati:
//   1. il ritardo    gli occhi arrivano prima della testa, le orecchie dopo; voltandosi le palpebre calano
//   2. le battute    chi parla prende fiato, accenta le parole, aspetta la risposta; chi ascolta tende le
//                    orecchie, e capisce un momento DOPO che l'altro ha finito
//   3. la vita       lo sguardo che non sta mai inchiodato, le ciglia, il naso, il sorriso che arriva agli occhi
// In più, i `gesti` che la regia chiama per nome su una parola (gesti.ts). Doc: docs/RECITAZIONE.md.
//
// Come il motore, non conosce nessun personaggio: va bene per chiunque abbia una PosaBase.

import { fnv1a32 } from "../../motore/caso";
import type { Attore, Battuta, Istante, PosaBase, Regia } from "../motore/contratti";
import { DISEGNI } from "../motore/ripresa";
import { batti, clamp, dado, lerp, rampa } from "../motore/numeri";
import { type NomeGesto, type Volto, gesto } from "./gesti";

export type { NomeGesto } from "./gesti";

/** Un gesto chiamato dalla regia, agganciato a una parola: mai a un secondo scritto a mano. */
export interface Nota {
  chi: string;
  gesto: NomeGesto;
  /** la parola (o le parole) di una battuta della scena, com'è scritta */
  su: string;
  /** quando la parola torna più volte: quale, da 0 */
  volta?: number;
  /** secondi da quella parola (negativo = prima). Chi reagisce arriva dopo: 0,3–0,6 */
  dopo?: number;
  dura?: number;
  /** 1 = com'è in gesti.ts */
  forza?: number;
}

export interface Recitazione {
  gesti?: readonly Nota[];
  /** quanto si vede quello che viene da solo, 0…1 (1); anche personaggio per personaggio */
  vita?: number | Readonly<Record<string, number>>;
}

/** La voce fuori campo: nessuno in scena la sente. */
const FUORI_CAMPO = "narratrice";

/** A che secondo della scena arriva una parola: la voce va a passo quasi costante, basta contare le lettere. */
export function quando(battute: readonly Battuta[], parola: string, volta = 0): number {
  let resta = volta;
  for (const b of battute)
    for (let k = b.testo.indexOf(parola); k >= 0; k = b.testo.indexOf(parola, k + 1)) if (resta-- === 0) return lerp(b.da, b.a, k / b.testo.length);
  throw new Error(`«${parola}» non c'è nelle battute della scena${volta ? ` (volta ${volta})` : ""}`);
}

/** Sale fra a e b, resta, scende fra c e d. */
const tiene = (t: number, a: number, b: number, c: number, d: number): number => rampa(t, a, b) * (1 - rampa(t, c, d));

/** Lo stesso istante, chiesto da due parti diverse, è lo stesso numero. */
const tondo = (v: number): number => Math.round(v * 1e6) / 1e6;

type Somma = (v: Partial<Volto>, k?: number) => void;

// -------------------------------------------------------------- le battute --
/** Chi parla: il fiato prima, un cenno sulle parole piene, e dopo aspetta. */
function parla(b: Battuta, t: number, somma: Somma): void {
  const fiato = tiene(t, b.da - 0.5, b.da - 0.12, b.da - 0.05, b.da + 0.35);
  somma({ resp: 1.4 * fiato, ciglio: 0.55 * fiato, testaPitch: -0.055 * fiato });
  const lungo = b.testo.length;
  for (const m of b.testo.matchAll(/[\p{L}']{4,}/gu)) {
    const p = lerp(b.da, b.a, (m.index + m[0].length * 0.4) / lungo);
    const k = tiene(t, p - 0.14, p, p, p + 0.26);
    somma({ testaPitch: 0.055 * k, ciglio: 0.6 * k, sorriso: 0.1 * k });
  }
  // «e allora?»: gli occhi restano aperti sull'altro
  const attesa = tiene(t, b.a, b.a + 0.3, b.a + 0.9, b.a + 1.7);
  somma({ ciglio: 0.5 * attesa, storto: 0.2 * attesa, pup: 0.05 * attesa, orecchie: -0.12 * attesa });
}

/** Chi ascolta: prima le orecchie, poi gli occhi; e la reazione arriva quando l'altro ha già finito. */
function ascolta(b: Battuta, t: number, lato: number, somma: Somma): void {
  const orecchie = tiene(t, b.da + 0.12, b.da + 0.4, b.a + 0.4, b.a + 1.3);
  const occhi = tiene(t, b.da + 0.24, b.da + 0.6, b.a + 0.2, b.a + 0.9);
  somma({ orecchie: -0.2 * orecchie, orecchioSolo: 0.2 * lato * orecchie, ciglio: 0.55 * occhi, chiuso: -0.05 * occhi, pup: 0.06 * occhi, testaRoll: 0.045 * lato * occhi });
  const capito = tiene(t, b.a + 0.3, b.a + 0.65, b.a + 1.1, b.a + 2);
  somma({ ciglio: 0.25 * capito, storto: 0.3 * capito, strizza: 0.25 * capito, testaPitch: 0.06 * tiene(t, b.a + 0.35, b.a + 0.6, b.a + 0.6, b.a + 1) });
}

// ------------------------------------------------------------------ la vita --
/** Lo sguardo salta da un punto all'altro del viso di chi guarda, e ogni volta si ferma. */
function sguardo(t: number, seme: number): [number, number] {
  const r = dado(seme);
  let prima: [number, number] = [0, 0];
  for (let a = 0.4 + r(); ; ) {
    const poi: [number, number] = [(r() - 0.5) * 0.5, (r() - 0.5) * 0.3];
    if (t < a) return prima;
    const k = rampa(t, a, a + 0.09);
    if (k < 1) return [lerp(prima[0], poi[0], k), lerp(prima[1], poi[1], k)];
    prima = poi;
    a += 0.7 + r() * 1.6;
  }
}

/** Istanti sparsi, a distanza fra `da` e `a` secondi l'uno dall'altro. */
function sparsi(fino: number, seme: number, da: number, a: number): number[] {
  const r = dado(seme);
  const out: number[] = [];
  for (let t = da * (0.4 + r()); t < fino; t += lerp(da, a, r())) out.push(t);
  return out;
}

// ------------------------------------------------------------------- recita --
/** Le figure di un taglio a un passo di disegno: l'n-esima «chi» è sempre la stessa. */
type Quadro = { attori: Attore[]; di: Map<string, PosaBase> };

export function recita(regia: Regia, { gesti = [], vita = 1 }: Recitazione = {}): Regia {
  // La regia è pura, quindi si può chiederle anche un po' prima e un po' dopo. Le risposte si tengono,
  // finché la scena è la stessa: costa poco e non cambia niente.
  let scena = "";
  const visti = new Map<string, Quadro>();

  const quadro = (i: Istante, passi: number): Quadro => {
    const { n, da, a } = i.taglio;
    // non si guarda oltre lo stacco: di là c'è un'altra inquadratura
    const ultimo = n === regia.tagli.length - 1 ? Infinity : a;
    const q = passi ? tondo(clamp(i.q + passi / DISEGNI, da, Math.max(i.q, ultimo))) : i.q;
    const chiave = `${n}|${q}`;
    // la bocca di `i` è quella di adesso: l'istante presente si chiede sempre, gli altri si tengono
    let v = passi ? visti.get(chiave) : undefined;
    if (!v) {
      const u = a > da ? clamp((q - da) / (a - da)) : 1;
      const attori = regia.attori({ ...i, t: q, q, mondo: passi ? tondo(i.mondo - i.q) + q : i.mondo, taglio: { ...i.taglio, u } });
      const di = new Map<string, PosaBase>();
      for (const [k, x] of attori.entries()) di.set(nome(attori, k), x.posa);
      v = { attori, di };
      if (passi) visti.set(chiave, v);
    }
    return v;
  };
  const nome = (attori: readonly Attore[], k: number) => `${attori[k].chi}#${attori.slice(0, k).filter((x) => x.chi === attori[k].chi).length}`;

  function volto(i: Istante, x: Attore, chiave: string, altri: readonly string[]): PosaBase {
    const t = i.q;
    const P = x.posa;
    const forza = typeof vita === "number" ? vita : (vita[x.chi] ?? 1);
    const a = (passi: number): PosaBase => quadro(i, passi).di.get(chiave) ?? P;
    const chiusi = P.chiuso ?? 0;
    // chi dorme o tiene gli occhi chiusi respira e basta; in un battito di ciglia invece il viso resta com'era
    const dorme = Boolean((P as { dorme?: number }).dorme);
    const sveglio = dorme ? 0 : 1 - rampa(chiusi, 0.5, 0.85);
    const ATTORNO = [-12, -8, -4, 0, 4, 8, 12];
    const desto = dorme ? 0 : 1 - rampa(ATTORNO.reduce((m, k) => m + ((k ? a(k) : P).chiuso ?? 0), 0) / ATTORNO.length, 0.45, 0.95);
    const v: Volto = { gx: 0, gy: 0, chiuso: 0, strizza: 0, ciglio: 0, storto: 0, orecchie: 0, orecchioSolo: 0, sorriso: 0, pup: 0, naso: 0, testaPitch: 0, testaRoll: 0, testaYaw: 0, resp: 0 };
    const somma: Somma = (d, k = forza) => {
      for (const [c, q] of Object.entries(d)) v[c as keyof Volto] += q * k;
    };

    // 1. il ritardo
    const [prima, dopo] = [a(-2), a(2)];
    const passa = (c: "gx" | "gy") => ((dopo[c] ?? 0) - (P[c] ?? 0)) * forza;
    const gira = clamp((Math.abs((dopo.testaYaw ?? 0) - (prima.testaYaw ?? 0)) * DISEGNI) / 4 / 1.3);
    somma({ testaPitch: 0.05 * gira, chiuso: 0.18 * gira });

    // 2. le battute
    const seme = fnv1a32(x.chi) % 9973;
    const lato = seme % 2 ? 1 : -1;
    const voci = i.battute.filter((b) => b.chi !== FUORI_CAMPO);
    for (const b of voci) if (t > b.da - 1 && t < b.a + 2.5) (b.chi === x.chi ? parla(b, t, somma) : ascolta(b, t, lato, somma));

    // 3. la vita
    const [gx, gy] = sguardo(i.mondo % 600, seme);
    somma({ gx, gy });
    somma({ naso: Math.max(0, ...sparsi(i.durata + 2, seme + 5, 4, 8).map((n) => Math.max(tiene(t, n, n + 0.08, n + 0.08, n + 0.2), tiene(t, n + 0.24, n + 0.32, n + 0.32, n + 0.5)))) });
    const riso = clamp(((P.sorriso ?? 0) - 0.35) / 0.65);
    // la palpebra di sopra accompagna gli occhi che scendono
    somma({ strizza: 0.6 * riso, chiuso: 0.08 * Math.max(0, P.gy ?? 0) });

    // quello che ha chiesto la regia
    for (const g of gesti) {
      if (g.chi !== x.chi) continue;
      const d = gesto(g.gesto, t - quando(i.battute, g.su, g.volta) - (g.dopo ?? 0), g.dura);
      if (d) somma(d, g.forza ?? 1);
    }

    // le ciglia: solo dove la regia non le ha già chiuse, mai insieme all'altro né mentre parla
    const attacca = (s: number) => voci.some((b) => b.chi === x.chi && s > b.da - 0.45 && s < b.da + 0.35);
    let ciglia = 0;
    for (const s of sparsi(i.durata + 2, seme, 2.2, 4.6)) {
      if (t <= s || t >= s + 0.32) continue;
      const vicino = [-20, -14, -8, 8, 14, 20].some((k) => (a(k).chiuso ?? 0) > 0.4);
      const insieme = altri.some((c) => c < x.chi && sparsi(i.durata + 2, fnv1a32(c) % 9973, 2.2, 4.6).some((o) => Math.abs(o - s) < 0.4));
      // col muso basso un occhio che si chiude sembra rabbia
      const basso = (P.testaPitch ?? 0) > 0.2 && (P.gy ?? 0) > 0.3;
      const stacco = s < i.taglio.da + 0.3 || s > i.taglio.a - 0.4;
      const parlando = voci.some((b) => b.chi === x.chi && s > b.da - 0.45 && s < b.a + 0.1);
      if (!vicino && !insieme && !basso && !stacco && !parlando) ciglia = Math.max(ciglia, batti(t, [s]));
    }

    // ---- e si mette insieme. Un campo che la regia non ha dato resta al pupazzo, se qui non si muove
    const O = P.orecchie ?? [0, 0];
    const Oprima = prima.orecchie ?? O;
    const tardi = (n: 0 | 1) => lerp(O[n], Oprima[n], forza);
    // il sopracciglio che sale è quello dell'occhio più vicino a noi: è lì che si legge
    const vicinoANoi = clamp((P.testaYaw ?? P.yaw ?? 0) * 4, -1, 1);
    const palpebra = attacca(t) ? Math.min(v.chiuso, 0) : v.chiuso;
    const socchiusi = clamp(chiusi + palpebra * sveglio, 0, 0.55);
    const out: PosaBase = {
      ...P,
      gx: clamp((P.gx ?? 0) + (passa("gx") + v.gx) * sveglio, -1, 1),
      gy: clamp((P.gy ?? 0) + (passa("gy") + v.gy) * sveglio, -1, 1),
      // mai del tutto chiusi per somma: chiudere gli occhi è una scelta, o un battito
      chiuso: Math.max(chiusi, socchiusi, ciglia * sveglio * Math.min(1, forza * 2)),
      // se la palpebra di sopra è già scesa quella di sotto sale poco: due fessure sembrano cattive
      strizza: clamp((P.strizza ?? 0) + Math.min(v.strizza, clamp(1 - 1.7 * socchiusi)) * desto),
      ciglio: [-1, 1].map((d, n) => clamp((P.ciglio?.[n] ?? 0) + (v.ciglio - d * vicinoANoi * v.storto) * desto, -1, 1)) as [number, number],
      naso: clamp((P.naso ?? 0) + v.naso),
      orecchie: [tardi(0) + v.orecchie + v.orecchioSolo, tardi(1) + v.orecchie - v.orecchioSolo * 0.3],
      testaPitch: (P.testaPitch ?? 0) + v.testaPitch,
      testaRoll: (P.testaRoll ?? 0) + v.testaRoll,
      resp: (P.resp ?? 0) + v.resp,
    };
    if (P.testaYaw !== undefined) out.testaYaw = P.testaYaw + v.testaYaw;
    if (P.sorriso !== undefined) out.sorriso = clamp(P.sorriso + v.sorriso, -1, 1);
    if (P.pup !== undefined) out.pup = clamp(P.pup + v.pup, 0.2, 0.75);
    return out;
  }

  return {
    ...regia,
    attori(i) {
      const questa = JSON.stringify([i.durata, i.battute]);
      if (questa !== scena) {
        visti.clear();
        scena = questa;
      }
      const { attori } = quadro(i, 0);
      const altri = attori.map((x) => x.chi);
      return attori.map((x, k) => ({ ...x, posa: { ...volto(i, x, nome(attori, k), altri), ...(x.posa.bocca === undefined ? {} : { bocca: x.posa.bocca }) } }));
    },
  };
}
