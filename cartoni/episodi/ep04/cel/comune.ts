// Quello che le scene di ep04 hanno in comune: i tempi delle parole, la notte di piena, dove si poggia,
// come si passa sui massi, come stanno i personaggi quando nessuno fa niente.
//
// Nessun secondo scritto a mano, nemmeno per gli stacchi: `scena("s07")` legge il copione con le sue
// voci e dice quando comincia e finisce ogni frase, anche prima che la narratrice sia registrata.
// Se una voce cambia (o la rilegge qualcun altro) tagli e gesti le vanno dietro.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { luogo as rivalba, MASSI, PASSERELLE, PIANO } from "../../../cel/luoghi/rivalba";
import { ACQUA, SALE, cimaArgine } from "../../../cel/luoghi/rive_basse";
import { type PosaLince, passoLince } from "../../../cel/cast/lince/posa";
import { fermo } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import type { PosaCustode } from "../../../cel/cast/custode/posa";
import type { PosaLontra } from "../../../cel/cast/lontra/posa";
import type { PosaMarmotta } from "../../../cel/cast/marmotta/posa";
import type { Attore as Chiunque, Battuta, Istante, Luce, Regia } from "../../../cel/motore/contratti";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { batti, clamp, lerp, liscio, ondeggia } from "../../../cel/motore/numeri";
import type { Battute, Narrazione } from "../../../motore/voce";
import { conLeVoci } from "../../../player/cartone";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { type Recitazione, recita } from "../../../cel/recitazione";
import ep04 from "../copione";

/** Un attore di questo episodio: la posa è quella di uno del cast (così un campo scritto male si vede). */
export interface Attore extends Chiunque {
  posa: PosaRocco | PosaZara | PosaLince | PosaCustode | PosaLontra | PosaMarmotta;
}

// ------------------------------------------------------------- le parole --
const VOCE = join(dirname(fileURLToPath(import.meta.url)), "../voce");
const leggi = <T>(f: string): T | null => (existsSync(join(VOCE, f)) ? (JSON.parse(readFileSync(join(VOCE, f), "utf8")) as T) : null);
const EP = conLeVoci(ep04, leggi<Narrazione>("narrazione.json"), leggi<Battute>("battute.json"));

export interface Tempi {
  durata: number;
  /** le frasi in ordine; quelle senza ripresa hanno il tempo stimato del copione */
  b: Battuta[];
}
export function scena(id: string): Tempi {
  const n = EP.inquadrature.findIndex((q) => q.id === id);
  if (n < 0) throw new Error(`scena sconosciuta: ${id}`);
  const q = EP.inquadrature[n];
  const inizio = EP.inquadrature.slice(0, n).reduce((s, p) => s + p.durata, 0);
  const b = (q.didascalie ?? []).map((d, k): Battuta => {
    const v = EP.voci.find((x) => x.q === id && x.didascalia === k);
    const testo = d.testo.replace(/[«»]/g, "");
    return v ? { chi: v.chi, testo, da: v.tg - inizio, a: v.tg - inizio + v.durata } : { chi: (typeof d.chi === "string" ? d.chi : d.chi?.[0]) ?? "narratrice", testo, da: d.da + 0.3, a: d.a - 0.5 };
  });
  return { durata: q.durata, b };
}
/** Il mezzo della pausa tra due frasi: lì si stacca. */
export const pausa = (a: Battuta, b: Battuta): number => (a.a + b.da) / 2;

/** A che secondo della scena arriva una parola della frase. */
export const quando = (b: Battuta, parola: string): number => {
  const k = b.testo.indexOf(parola);
  if (k < 0) throw new Error(`«${parola}» non c'è in «${b.testo}»`);
  return lerp(b.da, b.a, k / b.testo.length);
};

// --------------------------------------------------------------- le luci --
/** La notte di piena a pioggia finita, e come si fa più nera verso il punto più alto. */
export const NOTTE: Luce = mescolaLuce(LUCI.notteTempesta, LUCI.notteLuna, 0.85);
export const NOTTE_FONDA: Luce = mescolaLuce(LUCI.notteTempesta, LUCI.notteLuna, 0.6);
export const IMBRUNIRE: Luce = mescolaLuce(LUCI.tramonto, LUCI.notteLuna, 0.4);

// ----------------------------------------------------------- dove si sta --
/** Le rive basse: il pelo dell'acqua davanti alle zampe con quella piena, e la cima asciutta dell'argine. */
export const pelo = (piena: number): number => ACQUA - SALE * piena + 26;
export const argine = (x: number): number => cimaArgine(x) + 34;

/** La strada sui massi, da sinistra a destra: si cammina sul piano e si salta il vuoto. */
const TRATTI = [
  { da: -1e4, a: PASSERELLE[0].a - 20 },
  ...MASSI.map((m) => ({ da: m.x - m.largo * 0.44, a: m.x + m.largo * 0.44 })),
  { da: PASSERELLE[1].da + 20, a: 1e5 },
];
/** `piega`: quanto si raccoglie prima di staccarsi e quanto assorbe quando tocca, 0…1. */
export function sullaFila(x: number): { y: number; volo: number; piega: number } {
  for (let k = 0; k < TRATTI.length; k++) {
    const q = TRATTI[k];
    if (x >= q.da && x <= q.a) return { y: rivalba.terra(x), volo: 0, piega: Math.sin(Math.PI * clamp(Math.min(x - q.da, q.a - x) / 100)) };
    const dopo = TRATTI[k + 1];
    if (dopo && x > q.a && x < dopo.da) {
      const u = (x - q.a) / (dopo.da - q.a);
      return { y: lerp(rivalba.terra(q.a), rivalba.terra(dopo.da), u) - Math.sin(Math.PI * u) * 58, volo: Math.sin(Math.PI * u), piega: 0 };
    }
  }
  return { y: PIANO, volo: 0, piega: 0 };
}
export { MASSI, PIANO };

// --------------------------------------------------------- come si sta --
type Posa<P> = P & { orecchie: [number, number]; chiuso: number };
/** Le ciglia, mai mentre `chi` attacca a parlare. */
const ciglia = (i: Istante, chi: string, istanti: readonly number[]): number =>
  batti(i.t, istanti.filter((a) => !i.battute.some((b) => b.chi === chi && a > b.da - 0.45 && a < b.da + 0.3)));

export const roccoFermo = (i: Istante, verso: 1 | -1, istanti: readonly number[] = []): Posa<PosaRocco> => ({
  ...fermo(i.mondo, 0.85 * verso),
  sorriso: 0,
  pena: 0.25,
  pup: 0.54,
  chiuso: Math.max(0.04, ciglia(i, "rocco", istanti)),
  bocca: i.bocca("rocco"),
});
/** Zara in piedi (o seduta, con `inPiedi: 0`), attenta. */
export const zaraFerma = (i: Istante, verso: 1 | -1, istanti: readonly number[] = []): Posa<PosaZara> => ({
  inPiedi: 1,
  yaw: 0.8 * verso,
  testaYaw: 0.75 * verso,
  testaPitch: 0,
  testaRoll: ondeggia(i.mondo * 0.6, 7) * 0.02,
  gx: 0.3 * verso,
  sorriso: 0,
  pup: 0.5,
  coda: 0.35 + 0.12 * ondeggia(i.mondo * 0.8, 2),
  resp: Math.sin(i.mondo * 2.2),
  orecchie: [ondeggia(i.mondo, 3) * 0.07, ondeggia(i.mondo * 1.1, 9) * 0.07],
  chiuso: Math.max(0.03, ciglia(i, "zara", istanti)),
  bocca: i.bocca("zara"),
});
/** Una lince (o Cervara) ferma: ognuna respira col suo tempo. */
export const linceFerma = (i: Istante, verso: 1 | -1, seme: number, istanti: readonly number[] = []): Posa<PosaLince> => ({
  inPiedi: 1,
  seme,
  yaw: 0.8 * verso,
  testaYaw: 0.75 * verso,
  resp: Math.sin(i.mondo * 2 + seme),
  coda: 0.2,
  orecchie: [ondeggia(i.mondo * 0.9, seme) * 0.08, ondeggia(i.mondo, seme + 4) * 0.08],
  chiuso: batti(i.t, istanti),
});
/** Una portatrice a `x` della fila: cammina, e dove manca la pietra salta. */
export function portatrice(i: Istante, x: number, x0: number, posa: PosaLince, verso: 1 | -1 = 1): Attore {
  const { y, volo, piega } = sullaFila(x);
  const seme = posa.seme ?? 1;
  return {
    chi: "lince",
    x,
    y,
    appoggia: volo === 0,
    posa: {
      ...linceFerma(i, verso, seme, [((seme * 1.7) % 3) + 1, ((seme * 1.7) % 3) + 5]),
      yaw: 1.15 * verso,
      testaYaw: 1 * verso,
      passo: passoLince(Math.abs(x - x0) / Math.sin(1.15), 0.25) + 0.01 + seme,
      corsa: 0.25,
      testaPitch: -0.08 * volo,
      schiaccia: 0.22 * piega,
      ...posa,
    },
  };
}
/** Uno che va: parte piano, tiene, arriva piano. */
export const va = (t: number, da: number, a: number, x0: number, x1: number): number => lerp(x0, x1, liscio(clamp((t - da) / (a - da))));

// ---------------------------------------------------------- come si gira --
/**
 * Dove poggia: sui massi di rivalba si sta dritti (il terreno lì è a gradini, non è una salita), e chi è
 * sulla cima dell'argine è a terra, chi è nell'acqua no.
 */
function sta(a: Chiunque, luogo: string): Chiunque {
  if (luogo === "rivalba") return { ...a, posa: { salita: 0, ...a.posa } as Chiunque["posa"] };
  if (luogo === "rive_basse" && a.finoA === undefined && Math.abs(a.y - argine(a.x)) < 60) return { appoggia: true, ...a };
  // chi è nell'acqua del varco non cerca il fondo con le zampe: lo regge la scena
  if (luogo === "rive_basse" && a.finoA === undefined) return { appoggia: false, ...a };
  return a;
}
interface Giro extends Recitazione {
  /** se la scena chiede un'ora che cambia: riceve la luce del film e dice la sua */
  luce?: (film: Luce, i: Istante) => Luce;
}
/**
 * Le regole di tutto l'episodio in un posto solo: fondale e luce dalla mappa del film, volti che ascoltano,
 * peso a terra, coda che resta indietro. La scena dice solo quello che è suo.
 */
export function gira(id: string, regia: Omit<Regia, "luce">, { luce, ...recitazione }: Giro = {}): Regia {
  const fondale = fondaleFilm("ep04", id);
  // la notte resta quasi quattro minuti sullo schermo: un filo di luna in più, che i musi si leggano
  const film = (i: Istante): Luce => {
    const f = luceFilm("ep04", id, i.t / i.durata);
    return fondale === "notteTempesta" ? mescolaLuce(f, LUCI.notteLuna, 0.3) : f;
  };
  return recita({ fondale, peso: true, inerzia: true, ...regia, attori: (i) => regia.attori(i).map((a) => sta(a, regia.tagli[i.taglio.n].luogo ?? regia.luogo)), luce: luce ? (i) => luce(film(i), i) : film }, recitazione);
}
