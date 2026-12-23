// Un prato intero: il fondale dipinto e l'erba che ci cresce sopra, con lo stesso colore.

import type { Fotogramma, NomeLuce, Penna } from "../../../motore/contratti";
import { type Campo, erba, semina } from "./erba";
import { type ColorePrato, type Quota, versoSole } from "./natura";
import { mix, clamp } from "../../../motore/numeri";
import { tono } from "./tavolozza";
import { schizzi } from "./tempesta";

export interface Verdi {
  /** in ombra e al sole, in cima al pendio */
  ombra: string;
  sole: string;
  /** giù, vicino a noi */
  fondo: string;
  /** le macchie d'erba secca */
  secco: string;
  punta: string;
}
/** Il colore del prato: sole da un lato, più scuro verso di noi, macchie larghe d'erba secca. */
export function colorePrato(luce: NomeLuce, w: number, V: Verdi): ColorePrato {
  const t = tono(luce);
  return (x, y, v) => {
    const s = versoSole(luce, x, w);
    let col = mix(mix(V.ombra, V.sole, s * 0.8), V.fondo, clamp(v * 0.85 - 0.08));
    const m = Math.sin(x * 0.006 + y * 0.02) + Math.sin(x * 0.0021 - y * 0.013);
    col = mix(col, V.secco, clamp((m - 0.35) * 0.55) * 0.75);
    return t(col);
  };
}

export type Pianta = Omit<Campo, "colore" | "punta"> & {
  /** dove la pioggia non batte */
  coperto?(x: number, y: number): boolean;
};
/** L'erba viva di un luogo: si semina una volta per luce, si disegna dietro e davanti alle figure. */
export function prateria(w: number, V: Verdi, K: Pianta) {
  const seminati = new Map<NomeLuce, ReturnType<typeof semina>>();
  const fili = (luce: NomeLuce) => {
    let L = seminati.get(luce);
    if (!L) seminati.set(luce, (L = semina({ ...K, colore: colorePrato(luce, w, V), punta: tono(luce)(V.punta), fiori: K.fiori && { ...K.fiori, colori: K.fiori.colori.map((q) => (luce === "notteTempesta" ? mix(tono(luce)(q), "#5d6f68", 0.55) : tono(luce)(q))) } })));
    return L;
  };
  const alto: Quota = K.alto;
  return {
    dietro(pn: Penna, f: Fotogramma): void {
      erba(pn, f, fili(f.fondale), "dietro");
      schizzi(pn, f, alto, K.fondo, K.coperto);
    },
    davanti(pn: Penna, f: Fotogramma): void {
      erba(pn, f, fili(f.fondale), "davanti");
    },
  };
}
