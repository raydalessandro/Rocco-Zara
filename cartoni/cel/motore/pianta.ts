// cartoni/cel/motore/pianta.ts — le zampe conoscono il terreno (`regia.terreno`).
//
// La regia dice solo la strada (la x). Qui si guarda tutto il taglio e si decide, zampa per zampa, DOVE posa ogni
// passo: un punto del mondo, all'altezza del terreno, mai sul vuoto. Finché regge la zampa resta lì; poi si alza,
// passa sopra quello che c'è in mezzo e si posa sul punto dopo. Il corpo va dove lo tengono le zampe: sale quando
// salgono quelle davanti, si inclina, e scende quando scendono.
//
// Il personaggio non sa niente del terreno: riceve in `posa.piante` di quanto spostare ogni zampa. Lo sa fare chi
// dice `alta` nei suoi appoggi (`cast/<id>/appoggi.ts`). Per gli altri non cambia niente.
//
// Puro: stessi fotogrammi, stesse orme.

import type { Appoggio, Attore, Fotogramma, PesoFigura, PosaBase } from "./contratti";
import { clamp, lerp, liscio } from "./numeri";
import type { Terreno } from "./peso";

/** Una figura coi piedi per terra: quello che si disegna, e dove tocca. */
export interface Posata {
  attore: Attore;
  peso: PesoFigura;
}

/** Più in alto di così sul terreno del luogo non è a terra: sta su un ramo, in barca, in volo. */
const VICINO = 150;
/** Più avanti di così non è a terra: il suolo viene verso di noi per un bel pezzo, l'acqua profonda no. */
const DAVANTI = 330;
/** Sta sul terreno chi ha la y a `scarto` px da quella del luogo (sopra è meno di zero)? */
export const vicino = (scarto: number, posa: object): boolean =>
  scarto > -VICINO && scarto < ((posa as { acqua?: number }).acqua ? VICINO : DAVANTI);
/** Da quanto carico in su una zampa regge. */
const REGGE = 0.95;
/** Quanto una zampa può restare indietro o avanti rispetto al suo passo (unità del pupazzo): oltre, fa un passetto. */
const ALLUNGO = 46;
/** Quanto lontano dal suo posto a riposo può reggere, avanti o indietro (unità): prima si stacca, o tocca dopo. */
const ARRIVA = 58;
/** Fin quanto può girare il corpo (radianti) perché la falcata sia ancora quella: oltre, si è voltato. */
const VOLTA = 0.3;
/** Quanti disegni dura un passetto, e quanto si alza (unità). */
const PASSETTO = 7;
const ALZA = 13;
/** Di quanto il corpo segue la pendenza che sentono le zampe, e fin dove si inclina. */
const SEGUE = 0.72;
const PENDE = 0.36;
/** In quanti disegni il corpo sente il gradino (mezza finestra). */
const SENTE = 6;
/** Quanto cede il corpo quando una zampa prende il peso (unità, per una falcata intera), e in quanti disegni è più giù. */
const CEDE = 5;
const CEDE_DOPO = 2.5;
const FALCATA = 90;

type Tratti = NonNullable<Terreno["tratti"]>[string];

/** Il posto buono più vicino a `x`: dentro un tratto, a `m` dal bordo. Senza tratti va bene dappertutto. */
export function posto(x: number, tratti: Tratti, m = 0): number {
  if (!tratti?.length) return x;
  let meglio = x;
  let quanto = Infinity;
  for (const { da, a } of tratti) {
    const q = a - da > 2 * m ? clamp(x, da + m, a - m) : (da + a) / 2;
    if (Math.abs(q - x) < quanto) [meglio, quanto] = [q, Math.abs(q - x)];
  }
  return meglio;
}

/** Media pesata a campana, senza inventare niente oltre i bordi. */
function morbido(v: readonly number[], largo: number): number[] {
  return v.map((_, k) => {
    let [s, w] = [0, 0];
    for (let j = Math.max(0, k - largo * 2); j <= Math.min(v.length - 1, k + largo * 2); j++) {
      const p = Math.exp(-(((j - k) / largo) ** 2));
      s += v[j] * p;
      w += p;
    }
    return s / w;
  });
}
const mediana = (v: readonly number[]): number => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];

/** Un appoggio: dal disegno `da` al disegno `a` la zampa sta in (x, y). `piano`: quanto quella zampa sta più in basso a schermo. */
interface Passo {
  da: number;
  a: number;
  x: number;
  y: number;
  piano: number;
}

/** I tratti di disegni in cui la zampa regge; un passo troppo lungo per il corpo che va si spezza in passetti. */
function reggono(q: readonly Appoggio[], ferma: number, sfalsa: number): [number, number][] {
  const out: [number, number][] = [];
  const n = q.length;
  for (let k = 0; k < n; k++) {
    if (q[k].carico < REGGE) continue;
    let a = k;
    while (a + 1 < n && q[a + 1].carico >= REGGE) a++;
    // la strada che il corpo fa sopra questa zampa
    let da = k;
    let prima = true;
    for (let j = k; j <= a; j++) {
      const soglia = ferma * (prima ? sfalsa : 1);
      if (Math.hypot(q[j].x - q[da].x, (q[j].y - q[da].y) * 2) <= soglia || a - j < PASSETTO + 1 || j - da < PASSETTO) continue;
      out.push([da, j]);
      da = j + PASSETTO;
      j = da;
      prima = false;
    }
    out.push([da, a]);
    k = a;
  }
  return out;
}

/** Una figura, disegno per disegno dello stesso taglio. Niente se non è cosa da terreno: vola, dorme in barca, non ha zampe sue. */
export function posata(ff: readonly Fotogramma[], attori: readonly Attore[], T: Terreno): Posata[] | undefined {
  const p = T.piedi[attori[0].chi];
  const terra = T.terra[ff[0].luogo];
  const tratti = T.tratti?.[ff[0].luogo];
  if (!p || !terra) return undefined;
  const n = attori.length;
  if (attori.some((a) => a.appoggia === false || a.finoA !== undefined || a.riflesso?.solo)) return undefined;
  const scarti = attori.map((a) => a.y - terra(posto(a.x, tratti)));
  /** quanto più avanti o più indietro del terreno del luogo sta (la profondità): sempre quella */
  const davanti = mediana(scarti);
  if (!vicino(davanti, attori[0].posa) && !attori[0].appoggia) return undefined;

  const scala = attori.map((a) => p.scala * (a.scala ?? 1));
  const metti = (a: Attore, piante: PosaBase["piante"]): Attore => ({ ...a, posa: { ...a.posa, piante } });
  const zampe = (a: Attore, k: number) => p.appoggi({ x: a.x, y: a.y, s: scala[k], t: ff[k].q }, a.posa);
  // il passo com'è, sul piano: le zampe ferme al loro posto
  const nude = attori.map((a) => metti(a, {}));
  const tutti = nude.map(zampe);
  const nomi = tutti[0].filter((q) => q.zampa && q.alta !== undefined).map((q) => q.zampa!);
  if (nomi.length < 2) return undefined;
  const mossa = attori.some((a) => Math.abs(a.x - attori[0].x) > 2 || a.posa.passo !== attori[0].posa.passo || a.posa.yaw !== attori[0].posa.yaw);
  if (!mossa && !tratti) return undefined;

  /** l'altezza del terreno per questa figura, in x */
  const suolo = (x: number) => terra(x) + davanti;
  const verso = Math.sign(attori[n - 1].x - attori[0].x);
  const guarda = attori.map((a) => a.posa.yaw ?? 0.6);
  const fila = nomi.map((z, i) => {
    const q = tutti.map((L, k) => L.find((v) => v.zampa === z) ?? tutti[Math.max(0, k - 1)].find((v) => v.zampa === z)!);
    const s = scala[0];
    const passi: Passo[] = [];
    const riposo = q.map((v, k) => v.x - attori[k].x);
    // il centro della sua falcata, per come guarda in quel disegno: chi si volta porta le zampe dall'altra parte
    const centri = riposo.map((_, k) => {
      const L = riposo.filter((_, j) => Math.abs(guarda[j] - guarda[k]) < VOLTA);
      return (Math.max(...L) + Math.min(...L)) / 2;
    });
    // in diagonale: due zampe vanno prima, le altre due dopo
    for (const [da, a] of reggono(q, ALLUNGO * s, z === nomi[0] || z === nomi[3] ? 0.55 : 1)) {
      const dentro = q.slice(da, a + 1);
      const scarto = dentro.map((v, j) => v.x - attori[da + j].x);
      // dove sarebbe a metà del suo appoggio; se poi si ferma lì, dove resta
      let x = posto(mediana(dentro.map((v) => v.x)), tratti, dentro[0].r * 0.55);
      const u = passi[passi.length - 1];
      // camminando non si posa all'indietro; chi si è voltato, invece, rimette le zampe sotto di sé
      const strada = u ? attori[a].x - attori[u.da].x : 0;
      const va = Math.abs(strada) > 2 ? Math.sign(strada) : verso;
      const voltato = u && Math.abs(guarda[a] - guarda[u.a]) > VOLTA;
      if (u && !voltato && (x - u.x) * va < 0 && Math.abs(scarto[0] - scarto[scarto.length - 1]) > 1) x = u.x;
      const piano = mediana(dentro.map((v, j) => v.y - attori[da + j].y));
      // la gamba non si allunga come un elastico: se il punto è lontano, tocca dopo o si stacca prima
      const tesa = (k: number) => Math.abs(x - attori[k].x - centri[k]) > ARRIVA * s;
      let [i0, i1] = [da, a];
      if (passi.length) while (i1 - i0 > 4 && tesa(i0)) i0++;
      if (a < n - 1) while (i1 - i0 > 4 && tesa(i1)) i1--;
      passi.push({ da: i0, a: i1, x, y: suolo(x) + piano, piano });
    }
    return { z, i, q, passi };
  });

  // ---- dove sta ogni zampa, disegno per disegno
  interface Dove {
    x: number;
    /** il terreno sotto di lei (o tra i due appoggi), senza il suo `piano` */
    base: number;
    piano: number;
    lift: number;
    carico: number;
    r: number;
  }
  const dove = fila.map(({ q, passi }): Dove[] => {
    const s = scala[0];
    return q.map((v, k): Dove => {
      const lib = { piano: v.y - attori[k].y, r: v.r };
      const qui = passi.find((w) => k >= w.da && k <= w.a);
      if (qui) return { ...lib, x: qui.x, base: qui.y - qui.piano, piano: qui.piano, lift: 0, carico: 1 };
      const prima = passi.filter((w) => w.a < k).pop();
      const dopo = passi.find((w) => w.da > k);
      const alta = Math.max(0, v.alta ?? 0);
      if (!prima || !dopo) {
        const w = prima ?? dopo;
        const x = v.x + (w ? w.x - q[prima ? w.a : w.da].x : 0);
        return { ...lib, x, base: suolo(posto(x, tratti)), lift: alta, carico: v.carico };
      }
      const u = (k - prima.a) / (dopo.da - prima.a);
      const x = v.x + lerp(prima.x - q[prima.a].x, dopo.x - q[dopo.da].x, liscio(u));
      const [A, B] = [prima.y - prima.piano, dopo.y - dopo.piano];
      // se si sale la zampa si alza subito, se si scende arriva sopra e poi giù
      const base = lerp(A, B, liscio(clamp(A > B ? u / 0.62 : (u - 0.38) / 0.62)));
      const lift = Math.max(alta, ALZA * s * Math.sin(Math.PI * u));
      return { x, base, piano: lerp(prima.piano, dopo.piano, u), lift, carico: clamp(1 - lift / (14 * s)), r: v.r };
    });
  });
  // quello che sporge tra un appoggio e l'altro si scavalca, con un poco d'aria sotto
  fila.forEach(({ passi }, i) => {
    for (let m = 1; m < passi.length; m++) {
      const [da, a] = [passi[m - 1].a, passi[m].da];
      let manca = 0;
      for (let k = da + 1; k < a; k++) {
        const d = dove[i][k];
        const u = (k - da) / (a - da);
        const sotto = Math.min(suolo(posto(d.x, tratti)), suolo(d.x));
        const sale = Math.max(0, d.base - sotto) + 6 * scala[0] * Math.sin(Math.PI * u) - d.lift;
        if (d.base - sotto > 2) manca = Math.max(manca, sale / Math.max(0.35, Math.sin(Math.PI * u)));
      }
      if (manca > 0) for (let k = da + 1; k < a; k++) dove[i][k].lift += manca * Math.sin((Math.PI * (k - da)) / (a - da));
    }
  });

  // ---- il corpo: tra le zampe davanti e quelle dietro, un attimo in ritardo
  const media = (k: number, che: "a" | "d", f: (d: Dove) => number) => {
    const L = fila.filter((w) => w.z[0] === che).map((w) => f(dove[w.i][k]));
    return L.reduce((s, v) => s + v, 0) / Math.max(1, L.length);
  };
  // una gamba si piega, non si allunga: conta di più la zampa che sta più in basso
  const regge = (k: number, che: "a" | "d") => {
    const m = media(k, che, (d) => d.base);
    return m + 0.6 * (Math.max(...fila.filter((w) => w.z[0] === che).map((w) => dove[w.i][k].base), m) - m);
  };
  const testa = morbido(attori.map((_, k) => regge(k, "a")), SENTE);
  const coda = morbido(attori.map((_, k) => regge(k, "d")), SENTE);
  // il peso che passa: a ogni zampa che tocca, le spalle (o le anche) cedono un attimo e risalgono
  for (const { z, passi } of fila) {
    const sua = z[0] === "a" ? testa : coda;
    for (let m = 1; m < passi.length; m++) {
      const quanto = CEDE * scala[0] * clamp(Math.abs(passi[m].x - passi[m - 1].x) / (FALCATA * scala[0]));
      for (let k = passi[m].da; k < Math.min(n, passi[m].da + 16); k++) {
        const u = (k - passi[m].da) / CEDE_DOPO;
        sua[k] += quanto * u * Math.exp(1 - u);
      }
    }
  }
  const xa = attori.map((a, k) => media(k, "a", (d) => d.x) - a.x);
  const xd = attori.map((a, k) => media(k, "d", (d) => d.x) - a.x);
  const passo = morbido(xa.map((v, k) => v - xd[k]), SENTE);
  const mezzo = morbido(xa.map((v, k) => (v + xd[k]) / 2), SENTE);
  return attori.map((a, k): Posata => {
    const daSe = !!(a.posa as { salita?: number }).salita;
    const m = Math.abs(passo[k]) < 30 * scala[k] ? 0 : (testa[k] - coda[k]) / passo[k];
    const inclina = daSe || Math.abs(m) < 0.004 ? 0 : PENDE * Math.tanh((SEGUE * m) / PENDE);
    // quello che la schiena non riesce a inclinarsi, lo fa abbassandosi
    const resta = Math.abs((m - inclina) * passo[k]) / 2;
    const terreno = (testa[k] + coda[k]) / 2 - inclina * mezzo[k] + (daSe || Math.abs(m) < 0.004 ? 0 : 0.7 * resta);
    // dove il terreno è a pezzi comanda lui; altrove la regia può alzare o abbassare un poco chi vuole
    const y = daSe ? a.y : tratti ? terreno : a.y + terreno - suolo(a.x);
    const intero: Attore = { ...a, y };
    // si sposta ogni zampa finché, disegnata, è dove deve stare
    // (lo scarto si vede a schermo e si dà nel corpo: di lato o in avanti, secondo dove guarda)
    const { yaw = 0.6 } = a.posa;
    const via: Record<string, [number, number, number]> = Object.fromEntries(fila.map((w) => [w.z, [0, 0, 0]]));
    for (let giro = 0; giro < 3; giro++) {
      const ora = zampe(metti(intero, via), k);
      for (const w of fila) {
        const q = ora.find((v) => v.zampa === w.z);
        if (!q) continue;
        const d = dove[w.i][k];
        const v = via[w.z];
        const dx = clamp(v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw) + (d.x - q.x) / scala[k], -110, 110);
        v[0] = dx * Math.cos(yaw);
        v[2] = dx * Math.sin(yaw);
        v[1] = clamp(v[1] + (d.base + d.piano - d.lift - (q.y - (q.alta ?? 0) + inclina * (q.x - a.x))) / scala[k], -150, 110);
      }
    }
    for (const v of Object.values(via)) v.forEach((q, i) => (v[i] = Math.round(q * 100) / 100));
    const altri = zampe(metti(intero, via), k).filter((q) => !q.zampa).map((q) => ({ ...q, y: q.y + inclina * (q.x - a.x) }));
    const appoggi = [...fila.map((w): Appoggio => { const d = dove[w.i][k]; return { zampa: w.z, x: d.x, y: d.base + d.piano, r: d.r, carico: d.carico }; }), ...altri];
    return { attore: metti(intero, via), peso: { aTerra: true, inclina, appoggi } };
  });
}
