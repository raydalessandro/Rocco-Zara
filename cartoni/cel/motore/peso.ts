// cartoni/cel/motore/peso.ts — il peso: dove poggiano le zampe, che impronte lasciano, e se scivolano.
//
// Chi cammina a lungo e scivola va al passo giusto (`alPasso`): la strada resta quella della regia.
//
// Puro: aggiunge ai fotogrammi dei dati (`fotogramma.peso`), che poi il palco disegna in terreno.ts.
// Chi sa dire dove ha le zampe lo dice in `cartoni/cel/cast/<id>/appoggi.ts` (export const appoggi);
// per gli altri il palco le trova da solo, guardando il bordo basso della sagoma.

import type { Appoggi, Appoggio, Attore, Fotogramma, Orma, PesoFigura, Regia } from "./contratti";
import { TAU, clamp } from "./numeri";
import { posata, vicino } from "./pianta";
import { DISEGNI, type Scena, fotogrammaA } from "./ripresa";

/** Quello che serve sapere di chi è in scena e di dov'è, per nome. */
export interface Terreno {
  /** le zampe di chi le sa dire, e la sua scala */
  piedi: Readonly<Record<string, { appoggi: Appoggi; scala: number } | undefined>>;
  /** l'altezza del terreno di ogni luogo (`luogo.terra`) */
  terra: Readonly<Record<string, ((x: number) => number) | undefined>>;
  /** dove si può posare, nei luoghi che hanno dei vuoti (`luogo.tratti`) */
  tratti?: Readonly<Record<string, readonly { da: number; a: number }[] | undefined>>;
  /** dove il suolo finisce davanti, nei luoghi che hanno un bordo (`luogo.orlo`) */
  orlo?: Readonly<Record<string, ((x: number) => number) | undefined>>;
}

/** Su quanto terreno si misura la pendenza sotto una figura. */
const PASSO = 130;
/** Quante impronte si tengono in un fotogramma: le ultime. */
const IMPRONTE = 160;

/** Chi ha già le zampe sul terreno (`regia.terreno`, pianta.ts): dove tocca è deciso guardando tutto il taglio. */
const POSATE = new WeakMap<Attore, PesoFigura>();

function figura(a: Attore, f: Fotogramma, T: Terreno): PesoFigura {
  const gia = POSATE.get(a);
  if (gia) return gia;
  const terra = T.terra[f.luogo];
  const aTerra = a.appoggia ?? (a.finoA === undefined && !a.riflesso?.solo && !!terra && vicino(a.y - terra(a.x), a.posa));
  if (!aTerra) return { aTerra: false, inclina: 0, appoggi: [] };
  // chi ha già la salita nella sua posa si arrangia da solo
  const m = !terra || "salita" in a.posa ? 0 : (terra(a.x + PASSO) - terra(a.x - PASSO)) / (2 * PASSO);
  const inclina = Math.abs(m) < 0.004 ? 0 : clamp(m, -0.35, 0.35);
  const p = T.piedi[a.chi];
  if (!p) return { aTerra, inclina };
  const appoggi = p
    .appoggi({ x: a.x, y: a.y, s: p.scala * (a.scala ?? 1), t: f.q }, a.posa)
    .map((q) => ({ ...q, y: q.y + inclina * (q.x - a.x) }));
  return { aTerra, inclina, appoggi };
}

const figure = (f: Fotogramma, T: Terreno): PesoFigura[] => f.attori.map((a) => figura(a, f, T));

type Ripresa = Pick<Scena, "id" | "durata" | "voci"> & Partial<Pick<Scena, "coda">>;
/** Il taglio di un istante: come in ripresa.ts. */
const taglioA = (regia: Regia, t: number): number => {
  const n = regia.tagli.findIndex((x) => t < x.fino - 1e-6);
  return n < 0 ? regia.tagli.length - 1 : n;
};

// ------------------------------------------------------------ il passo --
/** Di quanto si può affrettare o rallentare il passo per seguire la strada. */
const FRETTA = [0.55, 1.7] as const;

/** Le zampe che reggono, se la figura `a` fosse alla fase `passo`. */
const zampe = (a: Attore, passo: number, f: Fotogramma, T: Terreno): Map<string, Appoggio> =>
  new Map((figura({ ...a, posa: { ...a.posa, passo } }, f, T).appoggi ?? []).filter((q) => q.zampa).map((q) => [q.zampa!, q]));

/**
 * Il passo che non scivola: a ogni fotogramma avanza di quanto serve perché le zampe a terra restino dove sono,
 * data la strada che la regia ha già deciso. Se alla fine ci si ferma, si ferma sulla stessa zampa della regia.
 */
function alPasso(ff: readonly Fotogramma[], j: number, T: Terreno): number[] {
  const suo = ff.map((f) => f.attori[j].posa.passo ?? 0);
  const out = [suo[0]];
  for (let k = 1; k < ff.length; k++) {
    const voluto = suo[k] - suo[k - 1];
    const prima = out[k - 1];
    if (!suo[k] || !suo[k - 1] || Math.abs(voluto) < 1e-4) {
      out.push(prima + voluto);
      continue;
    }
    const [a, b] = [ff[k - 1].attori[j], ff[k].attori[j]];
    const A = zampe(a, prima, ff[k - 1], T);
    const B = zampe(b, prima, ff[k], T);
    const e = 0.04 * Math.sign(voluto);
    const C = zampe(b, prima + e, ff[k], T);
    let [sopra, sotto] = [0, 0];
    for (const [z, q] of A) {
      const [r, s] = [B.get(z), C.get(z)];
      if (!r || !s || Math.min(q.carico, r.carico, s.carico) < 0.95) continue;
      const v = [(s.x - r.x) / e, (s.y - r.y) / e];
      sopra -= (r.x - q.x) * v[0] + (r.y - q.y) * v[1];
      sotto += v[0] * v[0] + v[1] * v[1];
    }
    out.push(prima + (sotto > 1 ? voluto * clamp(sopra / sotto / voluto, ...FRETTA) : voluto));
  }
  const giusto = finisceBene(out, suo);
  // su due o tre passi il conto può venire peggio di quello della regia: si tiene il migliore
  return slitta(ff, j, giusto, T) < slitta(ff, j, suo, T) ? giusto : suo;
}
/** Quanto scivolano in tutto le zampe che reggono, con questi passi. */
function slitta(ff: readonly Fotogramma[], j: number, passi: readonly number[], T: Terreno): number {
  let tot = 0;
  let prima = zampe(ff[0].attori[j], passi[0], ff[0], T);
  for (let k = 1; k < ff.length; k++) {
    const ora = zampe(ff[k].attori[j], passi[k], ff[k], T);
    for (const [z, q] of ora) {
      const p = prima.get(z);
      if (p && Math.min(p.carico, q.carico) >= 0.95) tot += Math.hypot(q.x - p.x, q.y - p.y);
    }
    prima = ora;
  }
  return tot;
}
/** Chi si ferma si ferma sulla zampa scelta dalla regia, non con una a mezz'aria. */
function finisceBene(out: number[], suo: readonly number[]): number[] {
  const n = out.length - 1;
  const fermo = n > 0 && Math.abs(suo[n] - suo[n - 1]) < 1e-3;
  if (!fermo) return out;
  const scarto = out[n] - suo[n];
  const manca = Math.round(scarto / TAU) * TAU - scarto;
  const strada = out[n] - out[0];
  return Math.abs(strada) < 1e-6 ? out : out.map((v) => v + (manca * (v - out[0])) / strada);
}

/** Le figure di ogni taglio (chi esce in dissolvenza compreso), a file di fotogrammi con gli stessi personaggi. `k`: il fotogramma della scena. */
function file(tutti: readonly Fotogramma[], regia: Regia): { n: number; pezzo: { k: number; f: Fotogramma }[] }[] {
  const out: { n: number; pezzo: { k: number; f: Fotogramma }[] }[] = [];
  const perTaglio = new Map<number, { k: number; f: Fotogramma }[]>();
  const metti = (n: number, k: number, f: Fotogramma) => perTaglio.set(n, [...(perTaglio.get(n) ?? []), { k, f }]);
  tutti.forEach((f, k) => {
    const n = taglioA(regia, f.t);
    metti(n, k, f);
    if (f.uscente) metti(n - 1, k, f.uscente.quadro);
  });
  for (const [n, L] of perTaglio) {
    // un personaggio che entra o esce a metà taglio spezza la fila
    let da = 0;
    const fila = (f: Fotogramma) => f.attori.map((a) => a.chi).join();
    for (let i = 1; i <= L.length; i++) {
      if (i < L.length && fila(L[i].f) === fila(L[da].f)) continue;
      out.push({ n, pezzo: L.slice(da, i) });
      da = i;
    }
  }
  return out;
}
/** Tutta la scena coi passi che non scivolano. Chiave: `${taglio}/${fotogramma}`. */
function passi(tutti: readonly Fotogramma[], regia: Regia, T: Terreno): Map<string, (number | undefined)[]> {
  const out = new Map<string, (number | undefined)[]>();
  for (const { n, pezzo } of file(tutti, regia)) {
    const ff = pezzo.map((x) => x.f);
    const colonne = ff[0].attori.map((a, j) => (T.piedi[a.chi] && ff.some((f) => f.attori[j].posa.passo) ? alPasso(ff, j, T) : undefined));
    pezzo.forEach(({ k }, r) => out.set(`${n}/${k}`, colonne.map((c) => c?.[r])));
  }
  return out;
}

/** Le figure con le zampe sul terreno: al posto di quelle della regia, taglio per taglio. */
function piantate(tutti: readonly Fotogramma[], regia: Regia, T: Terreno): Fotogramma[] {
  const nuovi = new Map<Attore, Attore>();
  for (const { pezzo } of file(tutti, regia)) {
    pezzo[0].f.attori.forEach((_, j) => {
      // chi si stacca da terra a metà (un salto) spezza la fila
      const fila = pezzo.map(({ f }) => ({ f, a: f.attori[j] }));
      let da = 0;
      for (let i = 1; i <= fila.length; i++) {
        if (i < fila.length && (fila[i].a.appoggia === false) === (fila[da].a.appoggia === false) && fila[i].f.luogo === fila[da].f.luogo) continue;
        const L = fila.slice(da, i);
        posata(L.map((x) => x.f), L.map((x) => x.a), T)?.forEach((p, r) => {
          nuovi.set(L[r].a, p.attore);
          POSATE.set(p.attore, p.peso);
        });
        da = i;
      }
    });
  }
  const con = (f: Fotogramma): Fotogramma => ({ ...f, attori: f.attori.map((a) => nuovi.get(a) ?? a), ...(f.uscente ? { uscente: { ...f.uscente, quadro: con(f.uscente.quadro) } } : {}) });
  return tutti.map(con);
}
/** Tutta la scena con le zampe sul terreno: si decide guardando fino in fondo, quindi si fa una volta per tutta la scena. */
const INTERE = new WeakMap<Regia, Map<string, Fotogramma[]>>();
function intera(regia: Regia, s: Ripresa, T: Terreno, a: number): Fotogramma[] {
  const fine = Math.max(a, Math.round(s.durata * DISEGNI) + (s.coda ?? 0));
  const mie = INTERE.get(regia) ?? new Map<string, Fotogramma[]>();
  INTERE.set(regia, mie);
  const chiave = `${s.id}/${s.durata}/${fine}`;
  const fatta = mie.get(chiave) ?? piantate(corretta(regia, s, (fine - 1) / DISEGNI, T), regia, T);
  mie.set(chiave, fatta);
  return fatta.slice(0, a);
}

/** La scena dall'inizio fino ad `a` secondi, coi passi corretti. */
function corretta(regia: Regia, s: Ripresa, a: number, T: Terreno): Fotogramma[] {
  const tutti = Array.from({ length: Math.round(a * DISEGNI) + 1 }, (_, k) => fotogrammaA(regia, s, k / DISEGNI));
  const P = passi(tutti, regia, T);
  const con = (f: Fotogramma, chiave: string): Fotogramma => {
    const c = P.get(chiave);
    return c?.some((v) => v !== undefined) ? { ...f, attori: f.attori.map((q, j) => (c[j] === undefined ? q : { ...q, posa: { ...q.posa, passo: c[j] } })) } : f;
  };
  return tutti.map((f, k) => {
    const n = taglioA(regia, f.t);
    const g = con(f, `${n}/${k}`);
    return f.uscente ? { ...g, uscente: { ...f.uscente, quadro: con(f.uscente.quadro, `${n - 1}/${k}`) } } : g;
  });
}

// ----------------------------------------------------------- le impronte --
interface Traccia extends Orma {
  /** quando è stata lasciata, e dove */
  t: number;
  luogo: string;
}

/** Tutte le impronte lasciate in questi fotogrammi. */
function tracce(ff: readonly Fotogramma[], T: Terreno): Traccia[] {
  const out: Traccia[] = [];
  const ultima = new Map<string, Appoggio>();
  for (const f of ff)
    figure(f, T).forEach((p, n) => {
      for (const q of p.appoggi ?? []) {
        if (!q.zampa || q.carico < 0.9) continue;
        const chiave = `${f.luogo}/${f.attori[n].chi}/${q.zampa}`;
        const u = ultima.get(chiave);
        if (u && Math.hypot(q.x - u.x, (q.y - u.y) * 2) < q.r * 1.5) continue;
        ultima.set(chiave, q);
        out.push({ t: f.t, luogo: f.luogo, x: q.x, y: q.y, r: q.r });
      }
    });
  return out;
}

/** I fotogrammi da `da` ad `a` (esclusi, come `fotogrammi` di ripresa.ts), col peso. */
export function conPeso(regia: Regia, s: Ripresa, T: Terreno, da: number, a: number): Fotogramma[] {
  if (a <= da) return [];
  const tutti = regia.terreno ? intera(regia, s, T, a) : corretta(regia, s, (a - 1) / DISEGNI, T);
  const storia = tracce(tutti, T);
  const uno = (f: Fotogramma): Fotogramma => {
    const mezzo = 1100 / f.camera.z;
    const orme = storia
      .filter((o) => o.t < f.t && o.luogo === f.luogo && Math.abs(o.x - f.camera.x) < mezzo)
      .slice(-IMPRONTE)
      .map(({ x, y, r }) => ({ x, y, r }));
    return { ...f, peso: { figure: figure(f, T), orme, ...(regia.terreno ? { terreno: true } : {}) }, ...(f.uscente ? { uscente: { ...f.uscente, quadro: uno(f.uscente.quadro) } } : {}) };
  };
  return tutti.slice(da).map(uno);
}

export interface Scivolata {
  chi: string;
  zampa: string;
  da: number;
  a: number;
  /** di quanti px del mondo si è spostata mentre reggeva */
  px: number;
}
/** Le zampe che si spostano mentre reggono il peso: di quanto, e quando. `corrette`: col passo di `conPeso`, o come le dice la regia. */
export function scivolate(regia: Regia, s: Ripresa, T: Terreno, corrette = false, tolleranza = 10): Scivolata[] {
  const out: Scivolata[] = [];
  const ferme = new Map<string, { q: Appoggio; da: number; a: number; px: number; chi: string }>();
  const chiudi = (k: string) => {
    const v = ferme.get(k);
    if (v && v.px > tolleranza) out.push({ chi: v.chi, zampa: v.q.zampa ?? "", da: v.da, a: v.a, px: Math.round(v.px) });
    ferme.delete(k);
  };
  let taglio = -1;
  const fine = s.durata - 1 / DISEGNI;
  const ff = corrette ? corretta(regia, s, fine, T) : Array.from({ length: Math.round(fine * DISEGNI) + 1 }, (_, k) => fotogrammaA(regia, s, k / DISEGNI));
  for (const f of ff) {
    const { t } = f;
    const n = taglioA(regia, t);
    if (n !== taglio) for (const k of [...ferme.keys()]) chiudi(k);
    taglio = n;
    const viste = new Set<string>();
    figure(f, T).forEach((p, j) => {
      for (const q of p.appoggi ?? []) {
        if (!q.zampa || q.carico < 0.95) continue;
        const k = `${j}/${f.attori[j].chi}/${q.zampa}`;
        viste.add(k);
        const v = ferme.get(k);
        if (!v) ferme.set(k, { q, da: t, a: t, px: 0, chi: f.attori[j].chi });
        else {
          v.a = t;
          v.px = Math.max(v.px, Math.hypot(q.x - v.q.x, q.y - v.q.y));
        }
      }
    });
    for (const k of [...ferme.keys()]) if (!viste.has(k)) chiudi(k);
  }
  for (const k of [...ferme.keys()]) chiudi(k);
  return out;
}

export interface Malferma {
  t: number;
  chi: string;
  zampa: string;
  /** "scivola": si sposta mentre regge; "stacca": regge ma non tocca (o affonda); "vuoto": regge dove non c'è niente */
  che: "scivola" | "stacca" | "vuoto";
  px: number;
}
/**
 * La prova delle zampe sul terreno, sui fotogrammi già pesati: dove sono DISEGNATE quelle che dovrebbero reggere.
 * Di ogni zampa e di ogni difetto resta il punto peggiore, taglio per taglio.
 */
export function malferme(ff: readonly Fotogramma[], regia: Pick<Regia, "tagli">, T: Terreno, tolleranza = 8): Malferma[] {
  const peggio = new Map<string, Malferma>();
  const prima = new Map<string, { k: number; n: number; x: number; y: number }>();
  ff.forEach((f, k) => {
    const n = taglioA(regia as Regia, f.t);
    f.attori.forEach((a, j) => {
      const p = T.piedi[a.chi];
      const peso = f.peso?.figure[j];
      if (!p || !peso?.aTerra || !a.posa.piante) return;
      const ora = p.appoggi({ x: a.x, y: a.y, s: p.scala * (a.scala ?? 1), t: f.q }, a.posa);
      const tratti = T.tratti?.[f.luogo];
      for (const q of peso.appoggi ?? []) {
        if (!q.zampa || q.carico < 0.999) continue;
        const v = ora.find((w) => w.zampa === q.zampa);
        if (!v) continue;
        const id = `${n}/${j}/${q.zampa}`;
        const [x, y] = [v.x, v.y - (v.alta ?? 0) + peso.inclina * (v.x - a.x)];
        const segna = (che: Malferma["che"], px: number) => {
          const c = `${id}/${che}`;
          if (px > tolleranza && px > (peggio.get(c)?.px ?? 0)) peggio.set(c, { t: f.t, chi: a.chi, zampa: q.zampa!, che, px: Math.round(px) });
        };
        const u = prima.get(id);
        if (u && u.k === k - 1) segna("scivola", Math.hypot(x - u.x, y - u.y));
        segna("stacca", Math.abs(y - q.y));
        if (tratti && !tratti.some((r) => x >= r.da && x <= r.a)) segna("vuoto", Math.min(...tratti.map((r) => Math.max(r.da - x, x - r.a))) + tolleranza);
        prima.set(id, { k, n, x, y });
      }
    });
  });
  return [...peggio.values()].sort((a, b) => a.t - b.t);
}

/** Chi posa una zampa oltre il bordo del luogo (`luogo.orlo`), sui fotogrammi già pesati: il punto peggiore, taglio per taglio. */
export function sporgenze(ff: readonly Fotogramma[], regia: Pick<Regia, "tagli">, T: Terreno, tolleranza = 8): Omit<Malferma, "che">[] {
  const peggio = new Map<string, Omit<Malferma, "che">>();
  for (const f of ff) {
    const orlo = T.orlo?.[f.luogo];
    if (!orlo) continue;
    f.peso?.figure.forEach((p, j) => {
      for (const q of p.appoggi ?? []) {
        const px = Math.round(q.y - orlo(q.x));
        const id = `${taglioA(regia as Regia, f.t)}/${j}/${q.zampa}`;
        if (q.zampa && q.carico > 0.999 && px > tolleranza && px > (peggio.get(id)?.px ?? 0)) peggio.set(id, { t: f.t, chi: f.attori[j].chi, zampa: q.zampa, px });
      }
    });
  }
  return [...peggio.values()].sort((a, b) => a.t - b.t);
}
