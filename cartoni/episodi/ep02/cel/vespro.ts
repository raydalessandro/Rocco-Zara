// Quello che le scene di ep02 hanno in comune: le luci del lago, come stanno le linci e Brénta
// quando nessuno fa niente, e chi sta dove sulla barca.
//
// Le azioni si agganciano alle parole (`quando`), non ai secondi: le voci definitive cambiano i tempi.
// Di fissi ci sono solo gli stacchi (`tagli`), messi nelle pause.

import type { PosaBrenta } from "../../../cel/cast/brenta";
import type { PosaCustode } from "../../../cel/cast/custode/posa";
import type { PosaFolaga } from "../../../cel/cast/folaga";
import type { PosaLince } from "../../../cel/cast/lince/posa";
import { POSE } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { type PosaZara, passoZara } from "../../../cel/cast/zara/posa";
import { type Barca, type Dove, barca } from "../../../cel/inserti/barca/bordo";
import type { Attore, Battuta, Cosa, Istante, Luce, OmbraATerra } from "../../../cel/motore/contratti";
import { TAU, clamp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { MOLO } from "../../../cel/luoghi/vespro_molo";
import { ciglia, quando as aCheSecondo, roccoSta, zaraSta } from "../../ep01/cel/incontro";
import { luceFilm } from "../../../film/colori";

export { ciglia, roccoSta, zaraSta };

/** La battuta che contiene queste parole: una didascalia può essere detta in più pezzi, e contarli non serve. */
export function frase(i: Istante, parole: string): Battuta {
  const b = i.battute.find((x) => x.testo.includes(parole));
  if (!b) throw new Error(`«${parole}» non lo dice nessuno`);
  return b;
}
/** A che secondo della scena si sentono queste parole. */
export const quando = (i: Istante, parole: string): number => aCheSecondo(frase(i, parole), parole);

/**
 * La luce del film in questa scena, con l'alone del sole abbassato: all'alba e al tramonto sta sopra alle figure, e chi
 * è da quella parte perde il colore. Zara è l'accento, e deve restare arancione.
 */
export function luceLago(i: Istante, scena: string): Luce {
  const l = luceFilm("ep02", scena, i.t / i.durata);
  // nel silenzio il colore cala, ma non fino a spegnere lei
  return { ...l, ...(l.satura === undefined ? {} : { satura: Math.max(0.82, l.satura) }), alone: { ...l.alone, forza: 0.4 * l.alone.forza } };
}

type Pose = { rocco: PosaRocco; zara: PosaZara; brenta: PosaBrenta; lince: PosaLince; custode: PosaCustode; folaga: PosaFolaga };
/** Un attore, con la posa controllata sul suo pupazzo. Brénta sta sempre in barca e la folaga in acqua: non poggiano a terra. */
export const att = <C extends keyof Pose>(chi: C, dove: { x: number; y: number; finoA?: number; scala?: number }, posa: Pose[C], altro: Partial<Attore> = {}): Attore => ({ chi, ...dove, posa, bordo: 0.9, ...(chi === "brenta" || chi === "folaga" ? { appoggia: false } : {}), ...altro });

/** Un gesto che va e torna: 0 → 1 → 0. */
export const cenno = (t: number, a: number, dura = 1.1): number => rampa(t, a, a + dura * 0.36) - rampa(t, a + dura * 0.55, a + dura);

/** Una lince che sta: respira, ogni tanto muove un orecchio. Il seme dà manto e tempi. */
export const linceSta = (i: Istante, seme: number, istanti: readonly number[] = []): PosaLince & { orecchie: [number, number] } => ({
  seme,
  testaRoll: ondeggia(i.mondo * 0.5, seme) * 0.025,
  resp: Math.sin(i.mondo * 1.9 + seme),
  chiuso: ciglia(i, "lince", istanti),
  orecchie: [0.05 + ondeggia(i.mondo * 0.9, seme) * 0.08, 0.05 + ondeggia(i.mondo * 0.8, seme + 4) * 0.08],
});

/** Brénta che ascolta e parla: gli occhi ridono sempre un po'. */
export const brentaSta = (i: Istante, istanti: readonly number[] = []): PosaBrenta & { orecchie: [number, number]; chiuso: number } => ({
  testaRoll: ondeggia(i.mondo * 0.5, 6) * 0.03,
  resp: Math.sin(i.mondo * 2.1),
  sorriso: 0.35,
  pup: 0.5,
  chiuso: ciglia(i, "brenta", istanti),
  bocca: i.bocca("brenta"),
  orecchie: [ondeggia(i.mondo, 2) * 0.06, ondeggia(i.mondo, 5) * 0.06],
});

// ---- la barca. In mezzo al lago va verso destra: Brénta a poppa, Zara davanti a lei, Rocco al centro.
export const POSTI = { zara: -0.13, rocco: 0.38 } as const;
/** Una vogata ogni due secondi e mezzo, e la strada che fa. */
export const VOGATA = 2.5;
export const ANDATURA = 62;
export const inBarca = (i: Istante, o: Partial<Dove> & Pick<Dove, "x" | "y">): Barca => barca({ t: i.mondo, carico: 1, fase: i.mondo / VOGATA, ...o });
/** I tre a bordo, dal più lontano al più vicino. */
export const equipaggio = (b: Barca, pose: { rocco: PosaRocco; zara: PosaZara; brenta: PosaBrenta }): Attore[] => [
  att("rocco", b.posto(POSTI.rocco, 0, 0), pose.rocco, { bordo: 0.9 * b.poppa.scala, appoggia: false }),
  att("brenta", b.poppa, pose.brenta, { bordo: 0.9 * b.poppa.scala, appoggia: false }),
  att("zara", b.posto(POSTI.zara, -40, 0), pose.zara, { bordo: 0.9 * b.poppa.scala, appoggia: false }),
];

/** L'ombra sotto chi è più piccolo di Rocco (per lui c'è `ombraSotto`). */
export const ombraDi = (x: number, y: number, a = 200, forza = 0.5): OmbraATerra => ({ x, y: y + 9, a, b: a * 0.15, forza });

/** Zara che cammina da ferma a ferma: la strada fatta e la posa delle zampe. `yaw` dice da che parte. */
export function zaraVa(t: number, da: number, durata: number, strada: number, yaw: number): { dx: number; posa: Pick<PosaZara, "yaw" | "inPiedi" | "passo" | "ampiezza"> } {
  const u = clamp((t - da) / durata);
  // parte piano, tiene, frena
  const k = 0.18;
  const f = u < k ? (u * u) / (2 * k) : u < 1 - k ? u - k / 2 : 1 - k - ((1 - u) * (1 - u)) / (2 * k);
  const fatta = (strada * f) / (1 - k);
  const vivo = rampa(u, 0, 0.12) * (1 - rampa(u, 0.86, 1));
  return { dx: Math.sign(yaw) * fatta, posa: { yaw, inPiedi: 1, passo: u > 0 && u < 1 ? passoZara(fatta / Math.abs(Math.sin(yaw))) + 0.001 : 0, ampiezza: vivo } };
}

/** Zara a ciambella, con l'involto slacciato davanti; `zampa` 0…1: quanto ci è andata sopra. */
export const dormeZara = (i: Istante, zampa: number): PosaZara => ({
  dorme: 1,
  posato: 1,
  tocca: zampa,
  yaw: -0.8,
  testaYaw: -0.45,
  chiuso: 1,
  resp: Math.sin((i.mondo / 4.2) * TAU),
  orecchie: [0.3, 0.35],
  sorriso: 0.12,
});

// ---- il molo
/** La barca ormeggiata: la prua verso il lago (sinistra), la poppa contro la testa del molo. */
export const ormeggio = (i: Istante, o: Partial<Dove> = {}): Barca => barca({ x: MOLO.barca + 130, y: MOLO.acqua, t: i.mondo, yaw: -Math.PI / 2 + 0.16, onda: 0.45, carico: 0.2, fermo: 1, ...o });

// ---- il largo
/** Dove la barca si ferma, in mezzo al lago (s16–s23), e come sta lì: i remi dentro, l'acqua quasi piatta. */
export const FERMA = 2620;
export const inMezzo = (i: Istante, o: Partial<Dove> = {}): Barca => inBarca(i, { x: FERMA, y: ACQUA, fermo: 1, onda: 0.35, ...o });
/** Rocco seduto al centro: non si muove. Parla solo la bocca. */
export const roccoFermo = (i: Istante, istanti: readonly number[] = []): PosaRocco => ({ ...POSE.inBarca, yaw: 0.62, testaYaw: 0.42, gx: 0.1, chiuso: ciglia(i, "rocco", istanti), bocca: i.bocca("rocco") });
/** Il centro della barca senza il dondolio: lì guarda la camera. */
export const centro = (x: number) => ({ x, brenta: { x: x - 515, y: ACQUA - 30 }, zara: { x: x - 96, y: ACQUA + 6 }, rocco: { x: x + 288, y: ACQUA + 6 } });

/** Il fondo della barca visto da vicino, con la corda sopra: il suo mezzo sta qui. */
export const LEGNO = { x: FERMA, y: 980 };
export const assi = (i: Istante, dondola = 0): Cosa => ({ tipo: "assi", piano: "dietro", dati: { ...LEGNO, dondola: dondola || Math.sin(i.mondo * 0.9) * 0.15 } });
