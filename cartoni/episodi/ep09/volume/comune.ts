// Il fuoco della carovana sul set (s16, s17, s19): chi sta dove, la luce, e come una regia di ep09 passa al set.
//
// La recitazione, i tempi e le voci sono quelli delle scene a strati (cel/), che restano come riserva.
// Il fuoco è in (0, 0). Rocco e Zara gli stanno a −x, Sodo a +x: la linea fra loro non si scavalca mai.

import { set as diRocco } from "../../../cel/cast/rocco/set";
import { set as diZara } from "../../../cel/cast/zara/set";
import { set as diBufalo } from "../../../cel/cast/bufalo/set";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { lerp } from "../../../cel/motore/numeri";
import type { Recitazione } from "../../../cel/recitazione";
import type { Obiettivo } from "../../../cel/set/camera";
import type { Lume } from "../../../cel/set/lume";
import { type Soggetto, linea, soggetto } from "../../../cel/set/mosse";
import { type AttoreSet, type RegiaGiro, proietta } from "../../../cel/set/proietta";
import { type Tempi, gira } from "../cel/comune";

export const ROCCO = [-800, 70] as const;
export const ZARA = [-1270, 170] as const;
export const SODO = [860, -40] as const;
/** Seduto, la testa di Rocco viene indietro; quella di Sodo accucciato scende. */
export const LUI: Soggetto = { ...soggetto(diRocco, ROCCO, { corpo: 1.3 }), x: ROCCO[0] + 120, z: ROCCO[1] + 34 };
export const sodoTesta = (giu: number): Soggetto => soggetto(diBufalo, SODO, { corpo: -1.45, giu: 235 * giu });
/** I due, Rocco a sinistra: Sodo in piedi, e a terra. */
export const IN_PIEDI = linea(LUI, sodoTesta(0));
export const A_TERRA = linea(LUI, sodoTesta(1));

/** Il fuoco: `piena` 0 vivo … 1 brace. Respira piano, non trema. */
export const fuoco = (i: Istante, piena = 0): Lume => ({
  x: 0,
  z: 0,
  alta: 1150,
  raggio: lerp(2700, 1900, piena),
  forza: (1 - 0.55 * piena) * (1 + 0.025 * Math.sin(i.mondo * 1.9) + 0.015 * Math.sin(i.mondo * 3.1 + 1)),
  buio: [0.47, 0.51, 0.74],
  caldo: [0.56, 0.37, 0.06],
  filo: "#ffc98a",
});

type Scena = Pick<Regia, "tagli" | "mondoDa" | "meteo" | "attori"> & { obiettivo(i: Istante): Obiettivo; sfoca?: RegiaGiro["sfoca"] };
export function sulSet(T: Tempi, { obiettivo, sfoca, ...r }: Scena, recitazione?: Recitazione): Regia {
  const base = gira(T, { luogo: "giro_campo", camera: () => ({ x: 960, y: 540, z: 1 }), ...r, tagli: r.tagli.map((q) => ({ ...q, primoPiano: false })) }, recitazione);
  return proietta({
    ...base,
    corpi: { rocco: diRocco, zara: diZara, bufalo: diBufalo },
    peso: false,
    luogo: "giro_campo",
    attori: (i) => base.attori(i) as AttoreSet[],
    obiettivo,
    sfoca,
    lume: (i) => fuoco(i, base.meteo?.(i).piena),
    sole: { giro: 0, lunga: 0, forza: 0 },
    // la notte la fa il lume: qui resta solo il colore delle ombre sui corpi
    luce: (i) => {
      const L = base.luce(i);
      return { ...L, tinta: { ...L.tinta, forza: 0 }, alone: { ...L.alone, forza: 0 } };
    },
  });
}
