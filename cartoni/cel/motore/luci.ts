// cartoni/cel/motore/luci.ts — le luci condivise, e come si passa dall'una all'altra.
//
// Una luce è una sola per tutto il quadro: tinge fondale e personaggi insieme.
// I colori di base dei pupazzi restano quelli delle schede: il caldo e il freddo
// vengono da qui. Chi dipinge un luogo può cambiarne le forme e il cielo per ogni
// luce, sapendo che questa tinta gli passa comunque sopra.

import type { Luce, NomeLuce } from "./contratti";
import { lerp, mix } from "./numeri";
import { portata } from "./terreno";

const BIANCO = "#ffffff";
const SENZA_TINTA = { alto: BIANCO, mezzo: BIANCO, basso: BIANCO, forza: 0 };
/** quanto dell'alone arriva addosso alle figure, se la luce non lo dice: di più le cancella */
export const ADDOSSO = 0.25;
const SENZA_ALONE = { x: 960, y: 540, raggio: 900, colore: BIANCO, forza: 0 };

export const LUCI: Record<NomeLuce, Luce> = {
  /** Prima del sole: grigio azzurro, ombre morbide e fredde, appena un filo chiaro da sinistra. */
  albaFredda: {
    portata: { lunga: 0.5, forza: 0.16, morbida: 0.9 },
    ombra: "#d9e0f7",
    lato: -1,
    filo: { colore: "#e6ecff", forza: 0.6 },
    tinta: { alto: "#8fa3cc", mezzo: "#c3cbe0", basso: "#97a5bd", forza: 0.75 },
    alone: { x: 200, y: 600, raggio: 900, colore: "#ffd9c0", forza: 0.22 },
    raggi: 0,
    polline: 0,
  },
  /** Il pomeriggio della Soglia: è la luce della prova, senza tinta. */
  giorno: {
    portata: { lunga: 0.42, forza: 0.4, morbida: 0.3 },
    ombra: BIANCO,
    lato: 1,
    filo: { colore: "#ffe9b0", forza: 1 },
    tinta: SENZA_TINTA,
    alone: SENZA_ALONE,
    raggi: 1,
    polline: 1,
  },
  /** Il sole che scende: oro, non ancora arancio. */
  tardoPomeriggio: {
    portata: { lunga: 0.75, forza: 0.42, morbida: 0.35 },
    ombra: "#f3e4ee",
    lato: 1,
    filo: { colore: "#ffdc9a", forza: 1 },
    tinta: { alto: "#f0d6c4", mezzo: "#ffdca6", basso: "#f1cf9f", forza: 0.6 },
    alone: { x: 1750, y: 440, raggio: 950, colore: "#ffc878", forza: 0.32 },
    raggi: 1,
    polline: 1,
  },
  /** La sera della prova. */
  tramonto: {
    portata: { lunga: 1.05, forza: 0.44, morbida: 0.45 },
    ombra: "#ecd6e6",
    lato: 1,
    filo: { colore: "#ffcf86", forza: 1 },
    tinta: { alto: "#d68caa", mezzo: "#ffaa6e", basso: "#d69682", forza: 0.8 },
    alone: { x: 1750, y: 560, raggio: 900, colore: "#ffaa50", forza: 0.56 },
    raggi: 1,
    polline: 1,
  },
  /** Notte d'acqua: blu, ma i musi si leggono sempre. */
  notteTempesta: {
    portata: { lunga: 0.3, forza: 0.12, morbida: 1 },
    ombra: "#a9b4dc",
    lato: 1,
    filo: { colore: "#bccdf5", forza: 0.55 },
    tinta: { alto: "#2f3d60", mezzo: "#53658c", basso: "#3b4a68", forza: 0.92 },
    alone: SENZA_ALONE,
    raggi: 0,
    polline: 0,
  },
  /** Dopo la pioggia: tutto pulito, chiaro, un po' freddo; il sole è basso a sinistra. */
  albaLavata: {
    portata: { lunga: 0.95, forza: 0.36, morbida: 0.45 },
    ombra: "#dfe3f8",
    lato: -1,
    filo: { colore: "#fff0d6", forza: 0.95 },
    tinta: { alto: "#cfdcf2", mezzo: "#fbeadb", basso: "#d3dde2", forza: 0.55 },
    alone: { x: 180, y: 520, raggio: 1000, colore: "#ffe0b4", forza: 0.34 },
    raggi: 0.4,
    polline: 0.15,
  },
  /** Notte serena: la luna fa le ombre nette e il bordo chiaro, e intorno si vede lontano. */
  notteLuna: {
    portata: { lunga: 0.55, forza: 0.42, morbida: 0.3 },
    ombra: "#aebbe4",
    lato: 1,
    filo: { colore: "#d6e2ff", forza: 0.7 },
    tinta: { alto: "#4a5f94", mezzo: "#7288ba", basso: "#54699a", forza: 0.72 },
    alone: SENZA_ALONE,
    raggi: 0,
    polline: 0,
  },
};

/** Da una luce all'altra (k 0…1). I colori pesano quanto la loro forza: una luce senza tinta non sbianca l'altra. */
export function mescolaLuce(a: Luce, b: Luce, k: number): Luce {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const peso = (fa: number, fb: number) => {
    const tot = (1 - k) * fa + k * fb;
    return tot > 0 ? (k * fb) / tot : k;
  };
  const kf = peso(a.filo.forza, b.filo.forza);
  const kt = peso(a.tinta.forza, b.tinta.forza);
  const ka = peso(a.alone.forza, b.alone.forza);
  return {
    ombra: mix(a.ombra, b.ombra, k),
    lato: lerp(a.lato, b.lato, k),
    filo: { colore: mix(a.filo.colore, b.filo.colore, kf), forza: lerp(a.filo.forza, b.filo.forza, k) },
    tinta: {
      alto: mix(a.tinta.alto, b.tinta.alto, kt),
      mezzo: mix(a.tinta.mezzo, b.tinta.mezzo, kt),
      basso: mix(a.tinta.basso, b.tinta.basso, kt),
      forza: lerp(a.tinta.forza, b.tinta.forza, k),
    },
    alone: {
      x: lerp(a.alone.x, b.alone.x, ka),
      y: lerp(a.alone.y, b.alone.y, ka),
      raggio: lerp(a.alone.raggio, b.alone.raggio, ka),
      colore: mix(a.alone.colore, b.alone.colore, ka),
      forza: lerp(a.alone.forza, b.alone.forza, k),
      addosso: lerp(a.alone.addosso ?? ADDOSSO, b.alone.addosso ?? ADDOSSO, ka),
    },
    ...(a.satura === undefined && b.satura === undefined ? {} : { satura: lerp(a.satura ?? 1, b.satura ?? 1, k) }),
    ...(a.portata || b.portata
      ? {
          portata: {
            lunga: lerp(portata(a).lunga, portata(b).lunga, k),
            forza: lerp(portata(a).forza, portata(b).forza, k),
            morbida: lerp(portata(a).morbida, portata(b).morbida, k),
          },
        }
      : {}),
    raggi: lerp(a.raggi, b.raggi, k),
    polline: lerp(a.polline, b.polline, k),
  };
}
