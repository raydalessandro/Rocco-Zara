// I tempi di una scena letti dalle sue parole: gli stacchi si agganciano alla voce, come i gesti.
//
//   const T = tempi("ep11", "s05");
//   tagli: [taglio(Q[0], T.quando("tre punte")), taglio(Q[1], 99)]
//
// Quando una ripresa cambia durata gli stacchi la seguono da soli. Vale per ep11 ed ep12.

import { existsSync, readFileSync } from "node:fs";
import type { Episodio } from "../../../motore/montaggio";
import type { Battute, Narrazione } from "../../../motore/voce";
import { conLeVoci } from "../../../player/cartone";
import type { Battuta } from "../../../cel/motore/contratti";
import { type Scena, scene } from "../../../cel/motore/ripresa";
import { quando } from "../../../cel/recitazione";
import { EP11 } from "../copione";
import { EP12 } from "../../ep12/copione";

const EPISODI = { ep11: EP11, ep12: EP12 } satisfies Record<string, Episodio>;
type Quale = keyof typeof EPISODI;
const girate = new Map<Quale, Scena[]>();

function scaletta(ep: Quale): Scena[] {
  let s = girate.get(ep);
  if (!s) {
    const leggi = <T>(nome: string): T | null => {
      const f = new URL(`../../${ep}/voce/${nome}`, import.meta.url);
      return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : null;
    };
    s = scene(conLeVoci(EPISODI[ep], leggi<Narrazione>("narrazione.json"), leggi<Battute>("battute.json")));
    girate.set(ep, s);
  }
  return s;
}

export interface Tempi {
  durata: number;
  battute: readonly Battuta[];
  /** a che secondo della scena si dice questa parola, com'è scritta nella voce */
  quando(parola: string, volta?: number): number;
  /** a che secondo finisce la battuta che la contiene */
  fine(parola: string): number;
}

export function tempi(ep: Quale, scena: string): Tempi {
  const s = scaletta(ep).find((x) => x.id === scena);
  if (!s) throw new Error(`${ep} non ha la scena ${scena}`);
  const battute: Battuta[] = s.voci.map((v) => ({ chi: v.chi, testo: v.testo, da: v.da, a: v.da + v.durata }));
  return {
    durata: s.durata,
    battute,
    quando: (parola, volta = 0) => quando(battute, parola, volta),
    fine: (parola) => {
      const b = battute.find((x) => x.testo.includes(parola));
      if (!b) throw new Error(`«${parola}» non c'è nelle battute di ${ep} ${scena}`);
      return b.a;
    },
  };
}
