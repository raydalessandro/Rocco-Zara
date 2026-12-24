// cartoni/cel/cast/rocco/scheletro.ts — dove stanno le ossa di Rocco, data una posa. Puro: gira anche nei test.
//
// Misure in unità di Rocco: x verso la SUA sinistra (a destra per chi lo guarda in faccia), y in giù con lo
// zero a terra, z in avanti. Tre spazi, uno dentro l'altro: corpo → terra (il corpo dondola, le zampe
// restano dove poggiano) → vista (il corpo gira, la camera guarda).

import type { Occhio, Posto } from "../../motore/contratti";
import { type P, TAU, type Terna, clamp, lerp, liscio } from "../../motore/numeri";
import { cambio, daOcchio, vistoDa } from "../../motore/passaggio";
import type { PosaRocco } from "./posa";

export type Tre = [number, number, number];
const giraX = ([x, y, z]: P, a: number): Tre => [x, y * Math.cos(a) + z * Math.sin(a), -y * Math.sin(a) + z * Math.cos(a)];
const giraY = ([x, y, z]: P, a: number): Tre => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
const giraZ = ([x, y, z]: P, a: number): Tre => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
const piu = (a: P, b: P): Tre => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const tra3 = (a: P, b: P, u: number): Tre => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// ------------------------------------------------------------------- passo --
/** Quanto una zampa resta a terra, in frazione di ciclo: è pesante, ne alza una per volta. */
export const APPOGGIO = 0.78;
/** Quanto scorre sotto di lui una zampa mentre poggia (unità di Rocco). */
const TIRO = 146;
/** Quanto avanza in un ciclo intero (unità di Rocco): se va diversamente, le zampe pattinano. */
export const FALCATA = TIRO / APPOGGIO;
/** Lo sfasamento delle zampe: dietro sinistra, davanti sinistra, dietro destra, davanti destra. */
const TOCCA = { ds: 0, as: 0.25, dd: 0.5, ad: 0.75 } as const;
export type Zampa = keyof typeof TOCCA;

export interface Piede {
  /** avanti e indietro rispetto a dove starebbe da ferma */
  z: number;
  alza: number;
  /** positivo = punta in giù */
  piega: number;
  /** quanto il cuscinetto si schiaccia */
  peso: number;
}
/** Una zampa alla fase del passo (radianti). */
export function piede(zampa: Zampa, passo: number): Piede {
  const f = passo / TAU - TOCCA[zampa];
  const u = f - Math.floor(f);
  if (u < APPOGGIO) {
    const v = u / APPOGGIO;
    // appena tocca si schiaccia; prima di staccarsi il tallone sale
    return { z: TIRO * (0.5 - v), alza: 0, piega: 0.3 * liscio(clamp((v - 0.86) / 0.14)), peso: Math.exp(-Math.pow((v - 0.1) / 0.09, 2)) };
  }
  const w = (u - APPOGGIO) / (1 - APPOGGIO);
  return {
    z: TIRO * lerp(-0.5, 0.5, liscio(w)),
    alza: 40 * Math.sin(Math.PI * Math.pow(w, 0.85)),
    piega: lerp(0.3, -0.12, w) + 0.6 * Math.sin(Math.PI * Math.min(1, w * 1.25)) * (w < 0.8 ? 1 : 0),
    peso: 0,
  };
}

// ------------------------------------------------------------------- vista --
/** La camera di un disegno: di solito all'altezza della pancia; dal basso, a terra e vicina. */
interface Vista {
  x: number;
  y: number;
  s: number;
  /** quanto è lontana: più è vicina più quello che sporge si ingrandisce */
  lontana: number;
  occhio: number;
  alza: number;
  /** la camera del set: al posto di tutto il resto */
  set?: Occhio;
}
function schermo(v: Vista, [x, y, z]: P, k0 = 1): number[] {
  if (v.set) {
    const [a, b, k] = vistoDa(v.set, [x, y, z]);
    return [v.x + v.s * a, v.y + v.s * b, z, v.s * k * k0];
  }
  const dy = y - v.occhio;
  const d = Math.max(120, v.lontana - z);
  const c = Math.cos(v.alza);
  const n = Math.sin(v.alza);
  const k = v.lontana / (d * c - dy * n);
  const giu = (dy * c + d * n) * k - v.lontana * Math.tan(v.alza);
  return [v.x + v.s * x * k, v.y + v.s * (v.occhio + giu), z, v.s * k * k0];
}

/** Uno spazio col suo modo di arrivare a schermo; `terra` porta un suo punto nello spazio di terra. */
export interface Spazio extends Terna {
  terra(p: P): Tre;
}

export interface Osso {
  zampa: Zampa;
  /** +1 = la sua sinistra */
  lato: number;
  davanti: boolean;
  /** quanto guarda verso di noi: sopra zero si disegna davanti al tronco */
  vicina: number;
  spalla: Tre;
  ginocchio: Tre;
  caviglia: Tre;
  /** un punto del piede (origine: dove poggia, in mezzo) → terra */
  piede(p: P): Tre;
  peso: number;
}
export interface Scheletro {
  /** le zampe e il terreno */
  terra: Spazio;
  corpo: Spazio;
  testa: Spazio;
  /** il mezzo del collo (terra) */
  collo: Tre;
  /** il centro del cranio (terra) */
  cranio: Tre;
  ossa: Osso[];
  /** quanto la testa (e la coda) è dalla nostra parte del tronco: 0 dietro, 1 davanti, in mezzo sta passando */
  testaDavanti: number;
  codaDavanti: number;
  /** quanto ha il sedere a terra (seduto o sdraiato), 0…1 */
  siede: number;
}

export const TESTA = 1.06;
const PERNO: Tre = [0, -215, -150];
const FEMORE = 78;
const CAVIGLIA: Tre = [0, -62, -4];
/** Quanto è grande da cucciolo, rispetto ad adesso. */
const PICCOLO = 0.52;
export const taglia = (cucciolo = 0): number => lerp(1, PICCOLO, cucciolo);

/**
 * Il corno storto: base larga sul naso, inclinato di ~20° verso la SUA sinistra, la punta che
 * si raddrizza verso l'alto. Una virgola, mai un uncino. [x, y, z, raggio]
 */
const CORNO: readonly P[] = [
  [0, 30, 144, 27],
  [8, 11, 159, 22.5],
  [17, -8, 168, 16.5],
  [24, -27, 171, 10],
  [27, -46, 169, 3.2],
];
/** Da cucciolo è lo stesso corno, appena spuntato. */
export const corno = (cucciolo = 0): number[][] => {
  const k = lerp(1, 0.5, cucciolo);
  return CORNO.map(([x, y, z, r]) => [x * k, 30 + (y - 30) * k, 144 + (z - 144) * k, r * k]);
};

export function scheletro({ x, y, s: intera, t = 0 }: Pick<Posto, "x" | "y" | "s"> & { t?: number }, posa: PosaRocco): Scheletro {
  const {
    yaw = -0.85,
    testaYaw = yaw + 0.12,
    testaPitch = 0.12,
    testaRoll = 0,
    passo = 0,
    collo = 0,
    zampaAlta = 0,
    avanti = 0,
    nocca = 0,
    abbassa = 0,
    pianta = 0,
    spinta = 0,
    basso = 0,
    salita = 0,
    siede = 0,
    raccolto = 0,
    gradino = 0,
    ginocchio: inGinocchio = 0,
    sdraiato = 0,
    tesa = 0,
    arretra = 0,
    arretraAlta = 0,
    scossa = 0,
    trema = 0,
    cucciolo = 0,
    occhio,
  } = posa;
  const s = intera * taglia(cucciolo);
  const aTerra = Math.max(siede, sdraiato); // il sedere
  const piegate = Math.max(inGinocchio, sdraiato); // le zampe davanti
  const brivido = (fase: number) => trema * (Math.sin(t * 41 + fase) * 0.65 + Math.sin(t * 57 + fase * 2.3) * 0.35);
  const v: Vista = { x, y, s, lontana: lerp(1500, 860, basso), occhio: lerp(-262, -20, basso), alza: lerp(0, 0.07, basso), set: occhio };

  const spazio = (terra: (p: P) => Tre, gira: (p: P) => Tre, centro: P, k = 1): Spazio => {
    // una faccia si vede se guarda la camera, non solo «in avanti»: conta per il ventre e il mento dal basso
    const o = giraY(terra(centro), yaw);
    const su = occhio ? 0 : Math.atan2(v.occhio - o[1], v.lontana - o[2]) * clamp(basso * 1.5);
    const D = daOcchio(occhio, o);
    return {
      s: s * k,
      terra,
      pro: (p) => schermo(v, giraY(terra(p), yaw), k),
      gira: (p) => {
        const [a, b, c] = D.gira(gira(p));
        return [a, b * Math.cos(su) - c * Math.sin(su), c * Math.cos(su) + b * Math.sin(su)];
      },
    };
  };
  const suolo = (z: number) => -Math.tan(salita) * z;
  const terra = spazio((p) => [p[0], p[1], p[2]], (p) => giraY(p, yaw), [0, -200, 0]);

  // --- il tronco: scende a ogni appoggio, si sposta sulle zampe che reggono
  const m = passo ? 1 : 0;
  const f = passo / TAU;
  const onda = (fase: number) => Math.cos(2 * TAU * (f - fase)) * m;
  const ondeggio = -Math.cos(TAU * (f - 0.02)) * m;
  // da seduto il sedere scende a terra e il petto resta su
  const giu = onda(0.31) * 6 + pianta * 9 + siede * 128 + sdraiato * 103;
  const becca = 0.24 * abbassa - salita + onda(0.29) * 0.018 + pianta * 0.02 - siede * 0.6 + inGinocchio * 0.42;
  const rolla = ondeggio * 0.034 - spinta * 0.07;
  const aLato = ondeggio * 11 + spinta * 20 + brivido(1) * 1.6;
  const muovi = (p: P): Tre => {
    const q = giraX(giraZ([p[0], p[1] - PERNO[1], p[2] - PERNO[2]], rolla), becca);
    return [q[0] + PERNO[0] + aLato, q[1] + PERNO[1] + giu, q[2] + PERNO[2] - scossa];
  };
  // sul pendio il perno sale o scende col terreno, e il tronco lo segue
  const nelCorpo = (p: P): Tre => piu(muovi(p), [0, suolo(PERNO[2]), 0]);
  const corpo = spazio(nelCorpo, (p) => giraY(giraX(giraZ(p, rolla), becca), yaw), [0, -240, -40]);

  // --- collo e testa: arrivano dopo, col loro peso
  const rel = clamp(Math.atan2(Math.sin(testaYaw - yaw), Math.cos(testaYaw - yaw)), -1.7, 1.7);
  const ritardo = onda(0.41) * 9;
  const base = nelCorpo([0, -316, 112]);
  const verso = tra3([0, -56, 66], [0, 34, 104], clamp(abbassa + pianta * 0.32));
  const cranio: Tre = [
    base[0] + Math.sin(rel) * 44 - ondeggio * 4 + brivido(4) * 2.2,
    base[1] + verso[1] + collo * 0.6 + ritardo + basso * 30,
    base[2] + verso[2] - (1 - Math.cos(rel)) * 46,
  ];
  const tp = testaPitch + onda(0.43) * 0.035 + abbassa * 0.3;
  const collo3 = tra3(nelCorpo([0, -290, 84]), cranio, 0.5);
  const grande = TESTA * lerp(1, 1.24, cucciolo);
  // nel set la testa si inclina attorno a dove guarda; a schermo, come sempre, attorno a noi
  const voltata = (p: P): Tre => (occhio ? giraY(giraZ(giraX(p, tp), testaRoll), testaYaw) : giraZ(giraY(giraX(p, tp), testaYaw), testaRoll));
  const inTesta = (p: P): Tre => {
    // pitch e yaw sono della testa, il roll è a schermo: così un cenno resta un cenno da ogni lato
    const q = voltata(p);
    return piu(cranio, giraY([q[0] * grande, q[1] * grande, q[2] * grande], -yaw));
  };
  const testa = spazio(inTesta, voltata, [0, 0, 0], grande);

  // --- le zampe: i piedi stanno dove poggiano, il ginocchio si trova da solo
  const inVista = occhio?.mano ?? (yaw < 0 ? 1 : -1);
  const yawVisto = yaw + daOcchio(occhio).yaw;
  const osso = (zampa: Zampa): Osso => {
    const davanti = zampa[0] === "a";
    const lato = zampa[1] === "s" ? 1 : -1;
    const p = m ? piede(zampa, passo) : { z: 0, alza: 0, piega: 0, peso: 0 };
    const sua = davanti && lato === inVista;
    const suaDietro = !davanti && lato === inVista;
    // dove la vuole il terreno
    const via = posa.piante?.[zampa];
    const zVia = via ? via[2] : 0;
    const z = (davanti ? 62 + pianta * 26 - siede * 20 : lerp(-156 - pianta * 24, -46, aTerra)) + p.z + zVia + (sua ? avanti + nocca * 6 + tesa * 152 : 0) - (suaDietro ? arretra : 0);
    const alza = p.alza - (via ? via[1] : 0) + (sua ? zampaAlta * 52 + nocca * 12 + gradino + tesa * 72 : 0) + (suaDietro ? arretraAlta : 0);
    const piega = p.piega + (sua ? clamp(zampaAlta) * 0.45 - clamp(zampaAlta - 1.5) * 0.4 + nocca * 1.05 - tesa * 0.4 : 0);
    const largo = davanti ? 68 : lerp(66, 112, aTerra);
    const poggia: Tre = [lato * largo * (1 + pianta * 0.3 - raccolto * 0.28) + (via ? via[0] : 0), suolo(z) - alza, z];
    // si piega facendo perno sulla punta; se la punta sale, sul tallone
    const perno = [0, 0, piega > 0 ? 52 : -40];
    // da seduto i piedi di dietro guardano un poco in fuori
    const fuori = davanti ? 0 : lato * 0.4 * aTerra * (1 - raccolto * 0.6);
    const inPiedi = piega - (alza - (via ? -via[1] : 0) > 0 ? 0 : salita);
    const ferma = piu(piu(poggia, perno), giraY(giraX([CAVIGLIA[0], CAVIGLIA[1], CAVIGLIA[2] - perno[2]], inPiedi), fuori));
    // piegata sotto di sé: il polso a terra, il piede dietro con la pianta in su
    const sotto = davanti ? piegate * (sua ? 1 - tesa : 1) : 0;
    const caviglia = tra3(ferma, [lato * 72, suolo(14) - 46, 14 + sdraiato * 20], sotto);
    const giro = lerp(inPiedi, 2.25, sotto);
    const nelPiede = (q: P) => piu(caviglia, giraY(giraX([q[0] - CAVIGLIA[0], q[1] - CAVIGLIA[1], q[2] - CAVIGLIA[2]], giro), fuori));
    const spalla = nelCorpo(davanti ? [lato * 60, -212, 62] : [lato * 58, -208, -148]);
    const dy = caviglia[1] - spalla[1];
    const dz = caviglia[2] - spalla[2];
    const d = Math.hypot(dy, dz);
    // la zampa portata avanti all'altezza della spalla ha il gomito che pende, non che sale
    const tesaAvanti = davanti ? clamp((dz / d - 0.6) / 0.25) : 0;
    const libero = Math.sqrt(Math.max(0, FEMORE * FEMORE - (d * d) / 4));
    const h = davanti ? lerp(libero * 0.85, -Math.max(libero * 0.6, d * 0.3), tesaAvanti) : libero * -0.35;
    const piegato: Tre = [
      lerp(spalla[0], caviglia[0], 0.55) + lato * 3 + brivido(lato * 2 + (davanti ? 0 : 3)) * 4.5,
      (spalla[1] + caviglia[1]) / 2 - (dz / d) * h,
      (spalla[2] + caviglia[2]) / 2 + (dy / d) * h,
    ];
    // seduto, il ginocchio di dietro sta in fuori e in alto, accanto al fianco
    const ginocchio = davanti
      ? tra3(piegato, [lato * 70, suolo(96) - 50, 96 + sdraiato * 34], sotto)
      : tra3(piegato, [lato * (112 - raccolto * 26), suolo(-96) - lerp(104, 88, sdraiato), -92], aTerra);
    const vicina = giraY([lato * 0.8, 0, davanti ? 0.5 : lerp(-0.5, 0.2, aTerra)], yawVisto)[2];
    return { zampa, lato, davanti, vicina, spalla, ginocchio, caviglia, piede: nelPiede, peso: p.peso };
  };
  const ossa = (["ds", "as", "dd", "ad"] as const).map(osso).sort((a, b) => a.vicina - b.vicina || (a.davanti ? 1 : -1));
  return { terra, corpo, testa, collo: collo3, cranio, ossa, testaDavanti: cambio(Math.cos(yawVisto), -0.31, -0.19, -0.25, occhio), codaDavanti: cambio(-Math.cos(yawVisto), 0.04, 0.16, 0.1, occhio), siede: aTerra };
}
