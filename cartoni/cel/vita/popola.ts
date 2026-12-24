// cartoni/cel/vita/popola.ts — mette la vita dietro la scena. Puro, e non conosce nessuna storia: chi abita dove glielo
// dà il film (`Popolo`), una volta sola, in un file come vita/index.ts:
//
//   export const popola = popolaCon({ dimore: DIMORE, forme: FORME, voli: VOLI });
//
// Aggiunge solo delle `cose` lontane alla regia: attori, camera e luce non cambiano. Come si disegnano è in
// vita/inserti/. Chi non chiama popola non ha niente. Doc: docs/VITA.md.
//
// Le regole: la vita sta in fondo e va piano; nei primi piani non c'è; se piove o tira vento forte rientrano
// tutti; una cosa sola passa alla volta. Lo stesso istante dà sempre lo stesso quadro.

import { fnv1a32 } from "../../motore/caso";
import type { Emozione } from "../inquadrature";
import type { Camera, Cosa, Istante, NomeLuce, Regia } from "../motore/contratti";
import { clamp, dado, lerp, rampa } from "../motore/numeri";
import { BREZZA } from "../motore/ripresa";

/** Chi abita un luogo: che cosa è, dove sta, su quale strato (`p`). Le specie e i voli hanno i nomi che dà la storia. */
export type Abitante<Specie extends string = string, Volo extends string = string> =
  /** un filo di fumo che sale dai boschi o da un camino */
  | { chi: "fumo"; p: number; x: number; y: number; alto: number }
  /** qualcuno che va da una porta all'altra */
  | { chi: "gente"; p: number; specie: Specie; da: number; a: number; y: number; s: number; carico?: boolean }
  /** una lontra in barca, alle reti */
  | { chi: "barca"; p: number; x: number; y: number; s: number; va: number }
  /** l'airone fermo nell'acqua bassa */
  | { chi: "airone"; p: number; x: number; y: number; s: number; verso: 1 | -1 }
  /** un pesce che salta e lascia i cerchi, dentro questo specchio d'acqua */
  | { chi: "pesce"; p: number; da: number; a: number; su: number; giu: number; s: number }
  /** qualcuno passa in cielo, sopra l'orizzonte `y` (alla parallasse `p`) */
  | { chi: "uccelli"; p: number; y: number; volo: Volo; quanti: number }
  /** foglie che cadono piano, dove siamo noi */
  | { chi: "foglie"; quante: number }
  /** farfalle sul prato, fra queste due quote */
  | { chi: "farfalle"; quante: number; su: number; giu: number };

export interface Dimora<Specie extends string = string, Volo extends string = string> {
  /** il punto di vista di partenza del luogo (`luogo.misura`): serve a sapere che cosa si vede */
  cx: number;
  cy: number;
  z0: number;
  /** dal più importante: con meno vita si tengono i primi */
  chi: readonly Abitante<Specie, Volo>[];
}

/** Chi cammina: misure per una figura di circa 100 di lunghezza. */
export interface Forma {
  /** quanto è alta alla spalla, lunga e spessa */
  alta: number;
  lunga: number;
  spessa: number;
  testa: number;
  /** quanto sta su la testa, sopra la schiena (in teste) */
  collo: number;
  /** la coda: dove arriva (x, y) e quanto è grossa */
  coda: readonly [number, number, number];
  pelo: string;
  scuro: string;
  chiaro: string;
  orecchie: "ciuffi" | "tonde";
  /** corna all'indietro, di questo colore */
  corna?: string;
}
/** Chi vola: i colori, e se è uno grande (collo e zampe si vedono) o piccolo. */
export interface Piume {
  grande: boolean;
  corpo: string;
  ala: string;
  becco: string;
  /** colpi d'ala: radianti al secondo */
  ritmo: number;
}
/** Un volo della storia: le piume, quanto va (px al secondo) e quanto è grande. */
export type Volatile = Piume & { va: number; s: number };

/** Chi vive nei luoghi di una storia. */
export interface Popolo {
  dimore: Readonly<Record<string, Dimora>>;
  forme: Readonly<Record<string, Forma>>;
  voli: Readonly<Record<string, Volatile>>;
}

export interface Vita {
  /** quanta vita, 0…1 (1) */
  quanto?: number;
  /** che cosa si sente nella scena: nella paura, nella colpa e nella tristezza intorno c'è meno */
  emozione?: Emozione;
  /** chi non deve esserci in questa scena */
  senza?: readonly Abitante["chi"][];
  /** se due scene di fila hanno gli uccelli nello stesso punto: un altro numero, un'altra sorte */
  seme?: number;
}

/** Quanto resta della vita intorno, emozione per emozione. Le altre: tutta. */
const RESTA: Partial<Record<Emozione, number>> = { paura: 0, minaccia: 0.2, colpa: 0.25, vergogna: 0.35, solitudine: 0.4, lite: 0.4, nostalgia: 0.6, diffidenza: 0.6 };

/** Di sera e di notte: chi resta. Il fumo c'è sempre. */
const DI_NOTTE = new Set<Abitante["chi"]>(["fumo", "foglie"]);
const NOTTE = new Set<NomeLuce>(["notteLuna", "notteTempesta"]);

/** Dove cade nel mondo di uno strato un punto dello schermo (il contrario di palco.ts: `mondo`). */
export function sulloSchermo(d: Dimora, cam: Camera, p: number): { z: number; x(sx: number): number; y(sy: number): number; sy(y: number): number } {
  const z = p === 1 ? cam.z : d.z0 * Math.pow(cam.z / d.z0, p);
  const x0 = lerp(d.cx, cam.x, p);
  const y0 = lerp(d.cy, cam.y, p);
  return { z, x: (sx) => x0 + (sx - 960) / z, y: (sy) => y0 + (sy - 540) / z, sy: (y) => 540 + (y - y0) * z };
}

/** La parallasse di chi vola: davanti alle nuvole di tutti i luoghi, dietro alla prima terra. */
const CIELO = 0.21;

export const popolaCon = (popolo: Popolo) => (regia: Regia, opzioni?: Vita): Regia => popola(popolo, regia, opzioni);

function popola({ dimore, forme, voli }: Popolo, regia: Regia, { quanto = 1, emozione, senza = [], seme = 0 }: Vita = {}): Regia {
  const k = clamp(quanto) * (emozione ? (RESTA[emozione] ?? 1) : 1);
  if (k <= 0) return regia;

  const vita = (i: Istante): Cosa[] => {
    const taglio = regia.tagli[i.taglio.n];
    const luogo = taglio.luogo ?? regia.luogo;
    const d = dimore[luogo];
    if (!d || (taglio.fuoco ?? "tutto") !== "tutto") return [];
    const luce = taglio.fondale ?? regia.fondale ?? "giorno";
    const m = { ...BREZZA, ...regia.meteo?.(i) };
    // col brutto tempo rientrano, piano: la pioggia e il vento salgono dentro la scena
    const fuori = (1 - rampa(m.pioggia, 0.05, 0.3)) * (1 - rampa(m.vento, 0.6, 0.85)) * (1 - rampa(m.piena ?? 0, 0, 0.15)) * (1 - rampa(m.fronte, 0.3, 0.7));
    if (fuori <= 0 || luce === "notteTempesta") return [];

    const presenti = d.chi.filter((a) => !senza.includes(a.chi) && (!NOTTE.has(luce) || DI_NOTTE.has(a.chi)));
    const quanti = Math.max(1, Math.round(presenti.length * k));
    return presenti.slice(0, quanti).flatMap((a, n) => una(a, d, i, fnv1a32(`${luogo} ${n} ${a.chi}`) % 9973, fuori));
  };

  /** La camera a metà del taglio: chi passa si vede da lì, in qualunque inquadratura. */
  const aMeta = (i: Istante): Camera => {
    const { n, da, a } = i.taglio;
    const t = (da + a) / 2;
    return regia.camera({ ...i, t, q: t, mondo: i.mondo - i.t + t, taglio: { n, da, a, u: 0.5 } });
  };

  const una = (a: Abitante, d: Dimora, i: Istante, sorte: number, forza: number): Cosa[] => {
    const t = i.mondo;
    switch (a.chi) {
      case "fumo":
        return [{ tipo: "vita_fumo", piano: "lontano", p: a.p, dati: { x: a.x, y: a.y, alto: a.alto, seme: sorte, forza } }];
      case "gente": {
        // da una porta all'altra, poi sta dentro un po'
        const lungo = Math.abs(a.a - a.da);
        const cammino = lungo / (70 * a.s);
        const u = (t + (sorte % 60)) % (cammino + 7);
        if (u >= cammino) return [];
        const fatto = u * 70 * a.s;
        return [{ tipo: "vita_gente", piano: "lontano", p: a.p, dati: { forma: forme[a.specie], x: a.da + Math.sign(a.a - a.da) * fatto, y: a.y, s: a.s, verso: Math.sign(a.a - a.da), passo: fatto / a.s, carico: a.carico ?? false, forza: forza * rampa(u, 0, 0.9) * (1 - rampa(u, cammino - 0.9, cammino)) } }];
      }
      case "barca":
        // avanti e indietro, piano, attorno al suo posto
        return [{ tipo: "vita_barca", piano: "lontano", p: a.p, dati: { x: a.x + Math.sin((t * a.va) / 170 + sorte) * 170, y: a.y, s: a.s, verso: Math.cos((t * a.va) / 170 + sorte) * a.va > 0 ? 1 : -1, seme: sorte, forza } }];
      case "airone":
        return [{ tipo: "vita_airone", piano: "lontano", p: a.p, dati: { x: a.x, y: a.y, s: a.s, verso: a.verso, seme: sorte, forza } }];
      case "pesce": {
        // uno ogni tanto; il primo dopo che la scena si è posata
        const ogni = 11;
        const giro = Math.floor((t + (sorte % 11)) / ogni);
        const u = t + (sorte % 11) - giro * ogni;
        if (u > 5) return [];
        const r = dado(sorte + giro * 31 + seme);
        const v = r();
        return [{ tipo: "vita_pesce", piano: "lontano", p: a.p, dati: { x: lerp(a.da, a.a, r()), y: lerp(a.su, a.giu, v), s: a.s, u, verso: r() < 0.5 ? -1 : 1, forza } }];
      }
      case "uccelli": {
        // uno stormo per taglio, e solo se c'è cielo da attraversare
        const cam = aMeta(i);
        const orizzonte = sulloSchermo(d, cam, a.p).sy(a.y);
        const { da, a: fine } = i.taglio;
        if (orizzonte < 150 || fine - da < 2.5) return [];
        const r = dado(sorte + i.taglio.n * 17 + fnv1a32(`${i.durata.toFixed(2)} ${seme}`));
        const V = sulloSchermo(d, cam, CIELO);
        const { va, s, ...piume } = voli[a.volo];
        const verso = r() < 0.5 ? -1 : 1;
        // a metà del taglio stanno in un terzo di lato, non sopra le teste
        const sx = 960 - verso * (330 + r() * 300) + verso * va * (i.t - (da + fine) / 2);
        const sy = lerp(80, Math.max(90, orizzonte - 90), 0.2 + 0.5 * r());
        return [{ tipo: "vita_uccelli", piano: "lontano", p: CIELO, dati: { piume, x: V.x(sx), y: V.y(sy), s: (s * 0.66) / V.z, verso, quanti: a.quanti, seme: sorte, forza } }];
      }
      case "foglie":
        return [{ tipo: "vita_foglie", piano: "dietro", dati: { quante: a.quante, seme: sorte, forza } }];
      case "farfalle":
        return [{ tipo: "vita_farfalle", piano: "dietro", dati: { quante: a.quante, su: a.su, giu: a.giu, seme: sorte, forza } }];
    }
  };

  // prima la vita, poi le cose della regia: quelle della storia restano sopra
  return { ...regia, cose: (i) => [...vita(i), ...(regia.cose?.(i) ?? [])] };
}
