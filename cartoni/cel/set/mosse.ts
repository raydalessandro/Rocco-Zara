// cartoni/cel/set/mosse.ts — i movimenti di camera del cinema, come specifiche. Puro. Il perché sta in docs/CINEPRESA.md.
//
//   const L = linea(Z, R);
//   const M = [L.campo("diffidenza"), L.spalla("tenerezza", 1), giroLento(L.campo("intesa"), 40)];
//   obiettivo: (i) => M[i.taglio.n].a(i.taglio.u)
//
// Chi dirige dice un'emozione, chi c'è e che mossa vuole. Quanto è grande la testa, dove sta nel quadro e quanto ci si
// avvicina vengono da `EMOZIONI` (cel/inquadrature): qui si trova solo il posto della camera nel mondo che dà quel quadro.

import { EMOZIONI, type Emozione } from "../inquadrature";
import { type P, lerp, liscio } from "../motore/numeri";
import { type Obiettivo, angolo, daPosto, posto, verso } from "./camera";

const G = Math.PI / 180;

/** Una testa sul set. */
export interface Soggetto {
  x: number;
  z: number;
  /** il centro della testa da terra, e quanto è alta (senza orecchie né corna) */
  su: number;
  testa: number;
  /** dove guarda (radianti, nel mondo) */
  yaw: number;
}
const TESTE = { rocco: { su: 615, testa: 430, avanti: 215 }, zara: { su: 426, testa: 230, avanti: 20 }, bufalo: { su: 560, testa: 215, avanti: 330 }, mastino: { su: 560, testa: 300, avanti: 400 } } as const;
/** La testa di chi poggia in [x, z], alto `quota`, col corpo girato di `corpo` e il muso verso `yaw`. */
export function soggetto(chi: keyof typeof TESTE, [x, z]: P, { quota = 0, corpo = 0, yaw, giu = 0 }: { quota?: number; corpo?: number; yaw?: number; giu?: number } = {}): Soggetto {
  const t = TESTE[chi];
  return { x: x + Math.sin(corpo) * t.avanti, z: z + Math.cos(corpo) * t.avanti, su: quota + t.su - giu, testa: t.testa, yaw: yaw ?? corpo };
}

export interface Mossa {
  nome: string;
  emozione: Emozione;
  su: readonly Soggetto[];
  /** la camera a `u` del taglio, 0…1 */
  a(u: number): Obiettivo;
}
export interface Scelte {
  /** 1: chi c'è guarda verso la destra del quadro; −1: verso la sinistra. In due lo decide `linea`, una volta per scena */
  lato?: 1 | -1;
  /** di quanti gradi la camera sta fuori dal muso (da soli), dalla perpendicolare (in due) o dalla linea (controcampo, spalla) */
  fuori?: number;
  lente?: number;
  /** quanto è alta la camera rispetto alla testa: 0 alla pari, 150 la guarda dall'alto, −150 dal basso (px) */
  sopra?: number;
  /** ritocchi di `EMOZIONI` */
  testa?: number;
  tra?: number;
  posto?: number;
  alto?: number;
  stringe?: number;
}

/** Il passo di una mossa: quasi sempre uguale, parte e arriva piano. */
const piano = (u: number) => lerp(u, liscio(u), 0.8);
const misto = (a: Obiettivo, b: Obiettivo, u: number): Obiettivo => ({
  giro: a.giro + (b.giro - a.giro) * u,
  lontana: lerp(a.lontana, b.lontana, u),
  alta: lerp(a.alta, b.alta, u),
  mira: [lerp(a.mira[0], b.mira[0], u), lerp(a.mira[1], b.mira[1], u)],
  guarda: lerp(a.guarda, b.guarda, u),
  lente: lerp(a.lente, b.lente, u),
});

/** La camera che da `giro`, lontana `d`, mette il punto [x, su, z] a (px, py) del quadro (0…1). */
function metti(giro: number, d: number, lente: number, p: { x: number; z: number; su: number }, px: number, py: number, alta: number): Obiettivo {
  const via = ((0.5 - px) * 1920 * d) / lente;
  return { giro, lontana: d, lente, alta, mira: [p.x + Math.cos(giro) * via, p.z - Math.sin(giro) * via], guarda: p.su + ((py - 0.5) * 1080 * d) / lente };
}
/** Avvicinarsi o allontanarsi lungo il taglio, quanto chiede l'emozione. */
const stringi = (nome: string, emozione: Emozione, su: readonly Soggetto[], fa: (k: number) => Obiettivo, stringe: number): Mossa => {
  const m = Math.sqrt(stringe);
  const [a, b] = [fa(m), fa(1 / m)];
  return { nome, emozione, su, a: (u) => (stringe === 1 ? a : misto(a, b, piano(u))) };
};

/** Il campo: uno solo, o due insieme. */
export function campo(e: Emozione, su: readonly [Soggetto] | readonly [Soggetto, Soggetto], s: Scelte = {}): Mossa {
  const F: { testa: number; davanti: number; su: number; tra?: number; stringe: number } = EMOZIONI[e];
  const { lato = 1, lente = 2050, sopra = 0, testa = F.testa, tra = F.tra ?? 0.4, alto = F.su, stringe = F.stringe } = s;
  const [a, b] = su;
  if (!b) {
    const giro = a.yaw - lato * (s.fuori ?? 35) * G;
    // il vuoto sta davanti al muso: la testa guarda verso +lato del quadro
    const px = s.posto ?? (lato > 0 ? 1 - F.davanti : F.davanti);
    const d = (a.testa * lente) / (testa * 1080);
    return stringi("campo", e, su, (k) => metti(giro, d * k, lente, a, px, alto, a.su + sopra), stringe);
  }
  const giro = verso([a.x, a.z], [b.x, b.z]) - (lato * Math.PI) / 2 + (s.fuori ?? 0) * G;
  const lunga = Math.hypot(a.x - b.x, a.z - b.z) * Math.cos((s.fuori ?? 0) * G);
  const d = Math.max((Math.max(a.testa, b.testa) * lente) / (testa * 1080), (lunga * lente) / (tra * 1920));
  const mezzo = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, su: (a.su + b.su) / 2 };
  return stringi("campo a due", e, su, (k) => metti(giro, d * k, lente, mezzo, s.posto ?? 0.5, alto, mezzo.su + sopra), stringe);
}

/** Uno in faccia, visto dalla parte dell'altro: con la sua spalla in quadro, o senza. */
function difaccia(nome: string, e: Emozione, chi: Soggetto, altro: Soggetto, lato: 1 | -1, conSpalla: boolean, s: Scelte): Mossa {
  const F = EMOZIONI[e];
  const { testa = conSpalla ? Math.min(0.34, F.testa) : F.testa, sopra = conSpalla ? 60 : 0, alto = conSpalla ? 0.42 : F.su, stringe = conSpalla ? 1.04 : F.stringe } = s;
  const fra = Math.hypot(chi.x - altro.x, chi.z - altro.z);
  // più chi è voltato è grande e vicino, più la camera gli gira attorno per non averlo davanti
  const fuori = s.fuori ?? (conSpalla ? Math.min(40, Math.max(14, Math.atan((altro.testa * 1.1) / fra) / G)) : 32);
  // per tenere la spalla la camera sta dietro a chi è voltato, e la grandezza la fa la lente
  const dietro = fra + altro.testa * 3.4;
  const lente = s.lente ?? (conSpalla ? Math.min(3200, Math.max(1500, (testa * 1080 * dietro) / chi.testa)) : 2400);
  const d = conSpalla ? dietro : (chi.testa * lente) / (testa * 1080);
  const giro = verso([chi.x, chi.z], [altro.x, altro.z]) - lato * fuori * G;
  // guarda verso l'altro: il vuoto, o la spalla, sta lì
  const px = s.posto ?? (conSpalla ? 0.5 - 0.13 * lato : lato > 0 ? 1 - F.davanti : F.davanti);
  return stringi(nome, e, [chi, altro], (k) => metti(giro, d * k, lente, chi, px, alto, (conSpalla ? Math.max(chi.su, altro.su) : chi.su) + sopra), stringe);
}

/**
 * La linea fra due che si parlano, e la parte da cui li si guarda: con 1 il primo sta a sinistra. Tutto quello che esce
 * da qui resta da quella parte, quindi la regola dei 180 gradi vale senza pensarci. `chi`: 0 il primo, 1 il secondo.
 */
export const linea = (a: Soggetto, b: Soggetto, lato: 1 | -1 = 1) => {
  const di = (chi: 0 | 1) => [[a, b, lato] as const, [b, a, lato > 0 ? -1 : 1] as const][chi];
  return {
    due: [a, b] as const,
    /** tutti e due, dalla perpendicolare */
    campo: (e: Emozione, s: Scelte = {}) => campo(e, [a, b], { ...s, lato }),
    /** uno in faccia, l'altro fuori quadro. Due di fila sono campo e controcampo */
    controcampo: (e: Emozione, chi: 0 | 1, s: Scelte = {}) => difaccia("controcampo", e, ...di(chi), false, s),
    /** uno in faccia, e un pezzo dell'altro, di spalle, a chiudere il bordo */
    spalla: (e: Emozione, chi: 0 | 1, s: Scelte = {}) => difaccia("sopra la spalla", e, ...di(chi), true, s),
  };
};

/** Da una mossa a un'altra mossa: la camera viaggia. */
const da = (nome: string, m: Mossa, a: (o: Obiettivo, u: number) => Obiettivo): Mossa => ({ ...m, nome, a: (u) => a(m.a(u), piano(u)) });

/** Il carrello: la camera scorre di lato di `px`, senza girarsi. */
export const carrello = (m: Mossa, px: number): Mossa =>
  da("carrello", m, (o, u) => ({ ...o, mira: [o.mira[0] + Math.cos(o.giro) * px * (u - 0.5), o.mira[1] - Math.sin(o.giro) * px * (u - 0.5)] }));
/** Il carrello che accompagna: tiene chi cammina sempre nello stesso posto del quadro. `dove` è di quanto si è spostato a `u`. */
export const segui = (m: Mossa, dove: (u: number) => P): Mossa => ({
  ...m,
  nome: "segui",
  a(u) {
    const o = m.a(u);
    const [x, z] = dove(u);
    return { ...o, mira: [o.mira[0] + x, o.mira[1] + z] };
  },
});
/** La panoramica: la camera resta dov'è e gira la testa di `gradi`. */
export const panoramica = (m: Mossa, gradi: number): Mossa =>
  da("panoramica", m, (o, u) => {
    const p = posto(o);
    const a = o.giro + Math.PI + gradi * G * (u - 0.5);
    return daPosto(p, [p[0] + Math.sin(a) * o.lontana, p[1] + Math.cos(a) * o.lontana], o);
  });
/** La gru: la camera sale (o scende) di `px`, continuando a guardare lo stesso punto. */
export const gru = (m: Mossa, px: number): Mossa => da("gru", m, (o, u) => ({ ...o, alta: o.alta + px * u }));
/** Il giro lento: la camera gira attorno a loro di `gradi`. */
export const giroLento = (m: Mossa, gradi: number): Mossa => da("giro lento", m, (o, u) => ({ ...o, giro: o.giro + gradi * G * (u - 0.5) }));
/** Due mosse insieme, o una che ne diventa un'altra: comincia in `a`, finisce in `b`. */
export const passaA = (a: Mossa, b: Mossa): Mossa => ({
  ...b,
  nome: `${a.nome} → ${b.nome}`,
  a(u) {
    const [p, q] = [a.a(u), b.a(u)];
    return misto(p, { ...q, giro: p.giro + angolo(q.giro - p.giro) }, piano(u));
  },
});

// ------------------------------------------------------------ le regole --
/** I limiti, per chi guarda e ha cinque anni. */
export const LIMITI = {
  /** gradi al secondo attorno a loro, e di panoramica */
  giro: 12,
  /** quanto può crescere o calare la figura in un secondo */
  stringe: 0.06,
  /** oltre, il disegno (che non inclina la camera) si sforma */
  altezza: 30,
  /** due tagli sulla stessa testa: o cambia l'angolo, o cambia la grandezza */
  angolo: 30,
  grandezza: 1.35,
};
export interface Montata {
  mossa: Mossa;
  dura: number;
}
/** Da che parte della linea fra i due sta la camera. */
const parte = (o: Obiettivo, [a, b]: readonly Soggetto[]) => {
  const [x, z] = posto(o);
  return Math.sign((b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x));
};
/** Le regole del cinema su una fila di tagli: che cosa non va, in parole. Vuoto: tutto a posto. */
export function difettiMosse(tagli: readonly Montata[], due?: readonly [Soggetto, Soggetto]): string[] {
  const out: string[] = [];
  tagli.forEach(({ mossa, dura }, n) => {
    const N = 24;
    const O = Array.from({ length: N + 1 }, (_, k) => mossa.a(k / N));
    const dt = dura / N;
    for (let k = 1; k <= N; k++) {
      const v = Math.abs(angolo(O[k].giro - O[k - 1].giro)) / G / dt;
      const g = Math.abs(Math.log((O[k].lente / O[k].lontana) * (O[k - 1].lontana / O[k - 1].lente))) / dt;
      if (v > LIMITI.giro) return void out.push(`taglio ${n + 1} (${mossa.nome}): gira a ${v.toFixed(0)} gradi al secondo, il massimo è ${LIMITI.giro}`);
      if (g > LIMITI.stringe) return void out.push(`taglio ${n + 1} (${mossa.nome}): si avvicina o si allontana troppo in fretta`);
      const su = Math.atan2(O[k].alta - O[k].guarda, O[k].lontana) / G;
      if (Math.abs(su) > LIMITI.altezza) return void out.push(`taglio ${n + 1} (${mossa.nome}): guarda da ${su.toFixed(0)} gradi, il massimo è ${LIMITI.altezza}`);
    }
  });
  for (let n = 1; n < tagli.length; n++) {
    const [p, q] = [tagli[n - 1].mossa, tagli[n].mossa];
    const [a, b] = [p.a(1), q.a(0)];
    if (due && parte(a, due) !== parte(b, due)) out.push(`fra il taglio ${n} e il ${n + 1} la camera scavalca la linea fra i due: destra e sinistra si scambiano`);
    const stessa = p.su.length === q.su.length && p.su.every((s, k) => Math.hypot(s.x - q.su[k].x, s.z - q.su[k].z) < 120);
    const gira = Math.abs(angolo(b.giro - a.giro)) / G;
    const cresce = Math.abs(Math.log((b.lente / b.lontana) * (a.lontana / a.lente)));
    if (stessa && gira < LIMITI.angolo && cresce < Math.log(LIMITI.grandezza)) out.push(`fra il taglio ${n} e il ${n + 1} cambia troppo poco: sembra un salto, non uno stacco`);
  }
  return out;
}
