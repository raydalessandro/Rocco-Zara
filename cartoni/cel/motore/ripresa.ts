// cartoni/cel/motore/ripresa.ts — dalla regia ai fotogrammi (dati), coi tempi veri delle voci.
//
// Una scena si gira da sola: i suoi fotogrammi dipendono solo dalla sua regia e
// dalle sue battute, mai da quello che viene prima. Il posto della scena
// nell'episodio lo dà la scaletta del copione, e serve solo al montaggio e all'audio.

import { fnv1a32 } from "../../motore/caso";
import { type Titolo, presenza } from "../../motore/didascalie";
import { type Episodio, scaletta } from "../../motore/montaggio";
import { type EpisodioConVoce, type EventoVoce, boccaBattuta } from "../../motore/voce";
import type { Battuta, Fotogramma, Istante, Meteo, Regia, TitoloInQuadro } from "./contratti";
import { clamp } from "./numeri";

export const FPS = 24;
/** Il tempo di una scena che non dice niente: brezza da sinistra. */
export const BREZZA: Meteo = { vento: 0.35, verso: 1, pioggia: 0, fronte: 0, lampo: 0, nebbia: 0, luccichii: 0 };
/**
 * Disegni al secondo dei personaggi: IL passo di tutta la saga, si cambia solo qui.
 * Uguale a FPS: con 12 la figura stava ferma un fotogramma sì e uno no mentre la camera
 * andava avanti, e camminate e carrellate si vedevano a scatti (Ray, 23/12/2026).
 */
export const DISEGNI: number = FPS;

/** Una voce della scena, a tempo locale. */
export type Voce = Pick<EventoVoce, "chi" | "testo" | "durata" | "piano" | "clip"> & { da: number };

export interface Scena {
  id: string;
  titolo: string;
  /** secondi dall'inizio dell'episodio */
  inizio: number;
  durata: number;
  /** il primo fotogramma nell'episodio, e quanti sono */
  primo: number;
  fotogrammi: number;
  /** fotogrammi in più, per la dissolvenza della scena dopo */
  coda: number;
  /** come si entra: la fa il montaggio */
  entrata: { tipo: "stacco" | "dissolvenza" | "nero"; fotogrammi: number };
  voci: Voce[];
  /** i titoli del copione, a tempo locale */
  titoli?: readonly Titolo[];
}

/** Le scene di un episodio (già con le voci), pronte da girare una per una. */
export function scene(ep: Episodio & Partial<Pick<EpisodioConVoce, "voci">>): Scena[] {
  const sc = scaletta(ep);
  const entrata = (n: number): Scena["entrata"] => {
    const e = sc[n]?.q.entrata;
    return !e || e.tipo === "stacco" ? { tipo: "stacco", fotogrammi: 0 } : { tipo: e.tipo, fotogrammi: Math.round(e.durata * FPS) };
  };
  return sc.map((p, n) => {
    const primo = Math.round(p.inizio * FPS);
    const dopo = entrata(n + 1);
    return {
      id: p.q.id,
      titolo: p.q.titolo,
      inizio: p.inizio,
      durata: p.fine - p.inizio,
      primo,
      fotogrammi: Math.round(p.fine * FPS) - primo,
      coda: dopo.tipo === "dissolvenza" ? dopo.fotogrammi : 0,
      entrata: entrata(n),
      voci: (ep.voci ?? [])
        .filter((v) => v.q === p.q.id)
        .map((v) => ({ chi: v.chi, testo: v.testo, durata: v.durata, piano: v.piano, clip: v.clip, da: v.tg - p.inizio })),
      ...(p.q.titoli?.length ? { titoli: p.q.titoli } : {}),
    };
  });
}

/** La bocca di un personaggio a t: dal volume della ripresa (25 valori al secondo), addolcita. */
export function boccaDi(voci: readonly Voce[], chi: string, t: number): number {
  for (const v of voci) {
    if (v.chi !== chi) continue;
    if (v.piano) {
      const b = boccaBattuta(v.piano, t - v.da);
      if (b > 0) return b;
      continue;
    }
    const b = v.clip?.bocca;
    if (!b || t < v.da - 0.04 || t >= v.da + b.length / 25 + 0.05) continue;
    const k = Math.floor((t - v.da) * 25);
    const a = (j: number) => Number(b[clamp(j, 0, b.length - 1)]) / 8;
    return clamp((a(k) * 0.6 + a(k + 1) * 0.25 + a(k - 1) * 0.15) * 0.95);
  }
  return 0;
}

/** I titoli che si vedono a t: entrano ed escono piano, una riga dopo l'altra. */
export const titoliA = (titoli: readonly Titolo[], t: number): TitoloInQuadro[] =>
  titoli
    .map((x) => ({ righe: x.righe, forza: presenza(t, x.da, x.a, 0.9) }))
    .filter((x) => x.forza > 0)
    .map(({ righe, forza }) => ({ forza, righe: righe.map((r, n) => ({ ...r, forza: clamp(forza * 1.4 - n * 0.2) })) }));

type Ripresa = Pick<Scena, "id" | "durata" | "voci" | "titoli">;

/** Il fotogramma (solo dati) di una scena al tempo t. Puro. */
export function fotogrammaA(regia: Regia, s: Ripresa, t: number): Fotogramma {
  let n = regia.tagli.findIndex((x) => t < x.fino - 1e-6);
  if (n < 0) n = regia.tagli.length - 1;
  const titoli = titoliA(s.titoli ?? [], t);
  const f: Fotogramma = { ...nelTaglio(regia, s, t, n), ...(titoli.length ? { titoli } : {}) };
  // si entra sfumando: il taglio di prima va avanti sotto, e se ne va piano
  const sfuma = n > 0 ? (regia.tagli[n].sfuma ?? 0) : 0;
  const k = sfuma > 0 ? (t - regia.tagli[n - 1].fino) / sfuma : 1;
  return k < 1 - 1e-6 ? { ...f, uscente: { quadro: nelTaglio(regia, s, t, n - 1), forza: clamp(1 - k) } } : f;
}

/** Il quadro di un taglio al tempo t, senza titoli né dissolvenze. */
function nelTaglio(regia: Regia, s: Ripresa, t: number, n: number): Fotogramma {
  const q = Math.floor(t * DISEGNI + 1e-6) / DISEGNI;
  const taglio = regia.tagli[n];
  const da = n > 0 ? regia.tagli[n - 1].fino : 0;
  // chi esce in dissolvenza finisce quando non si vede più: così la camera non si ferma a metà
  const a = n === regia.tagli.length - 1 ? Math.max(s.durata, da) : taglio.fino + (regia.tagli[n + 1].sfuma ?? 0);
  const mondo = (regia.mondoDa ?? (fnv1a32(s.id) % 6000) / 10) + t;
  const battute: Battuta[] = s.voci.map((v) => ({ chi: v.chi, testo: v.testo, da: v.da, a: v.da + v.durata }));
  const i: Istante = {
    t,
    q,
    durata: s.durata,
    mondo,
    taglio: { n, da, a, u: a > da ? clamp((t - da) / (a - da)) : 1 },
    bocca: (chi) => boccaDi(s.voci, chi, t),
    battute,
  };
  const iq: Istante = { ...i, t: q, mondo: mondo - t + q, bocca: (chi) => boccaDi(s.voci, chi, q) };
  return {
    t,
    q,
    mondo,
    luogo: taglio.luogo ?? regia.luogo,
    fondale: taglio.fondale ?? regia.fondale ?? "giorno",
    camera: regia.camera(i),
    fuoco: taglio.fuoco ?? "tutto",
    primoPiano: taglio.primoPiano ?? true,
    nuvole: regia.nuvole?.(i) ?? 0,
    cielo: regia.cielo ?? fnv1a32(s.id) % 7,
    meteo: { ...BREZZA, ...regia.meteo?.(i) },
    luce: regia.luce(i),
    attori: regia.attori(iq),
    cose: regia.cose?.(i) ?? [],
    ombre: regia.ombre?.(i) ?? [],
    velo: regia.velo?.(i) ?? null,
  };
}

/** Tutti i fotogrammi di una scena, coda compresa. */
export const fotogrammi = (regia: Regia, s: Scena, da = 0, a = s.fotogrammi + s.coda): Fotogramma[] =>
  Array.from({ length: Math.max(0, a - da) }, (_, k) => fotogrammaA(regia, s, (da + k) / FPS));

/** Cosa non va in una regia: tagli fuori ordine o oltre la fine, numeri rotti, camera impossibile. */
export function difetti(regia: Regia, s: Pick<Scena, "id" | "durata" | "voci">, passo = 1 / DISEGNI): string[] {
  const out = new Set<string>();
  regia.tagli.forEach((x, n) => {
    if (x.fino <= (n > 0 ? regia.tagli[n - 1].fino : 0)) out.add(`${s.id}: il taglio ${n + 1} finisce prima di cominciare`);
    if (n < regia.tagli.length - 1 && x.fino >= s.durata) out.add(`${s.id}: il taglio ${n + 1} finisce a ${x.fino}s, ma la scena dura ${s.durata.toFixed(1)}s`);
    if (x.sfuma === undefined) return;
    const da = n > 0 ? regia.tagli[n - 1].fino : 0;
    const lungo = (n < regia.tagli.length - 1 ? x.fino : s.durata) - da;
    if (n === 0) out.add(`${s.id}: il primo taglio non può sfumare: come si entra nella scena lo dice il copione (entrata)`);
    else if (!(x.sfuma > 0 && x.sfuma <= lungo)) out.add(`${s.id}: il taglio ${n + 1} sfuma per ${x.sfuma}s, ma dura ${lungo.toFixed(1)}s`);
  });
  if (!regia.tagli.length) return [`${s.id}: nessun taglio`];
  const rotti = new Set<string>();
  const numeri = (v: unknown, dove: string, t: number): void => {
    if (typeof v === "number" && !Number.isFinite(v)) {
      if (!rotti.has(dove)) out.add(`${s.id}: ${dove} non è un numero (la prima volta a ${t.toFixed(2)}s)`);
      rotti.add(dove);
    }
    else if (v && typeof v === "object") for (const [k, w] of Object.entries(v)) numeri(w, `${dove}.${k}`, t);
  };
  for (let t = 0; t < s.durata; t += passo) {
    const f = fotogrammaA(regia, s, t);
    if (!(f.camera.z > 0.1 && f.camera.z < 40)) out.add(`${s.id}: zoom ${f.camera.z} a ${t.toFixed(2)}s`);
    numeri(f, "fotogramma", t);
    if (out.size > 20) break;
  }
  return [...out];
}
