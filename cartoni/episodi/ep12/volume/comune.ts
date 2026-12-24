// Il cerchio del valico sul set (s06, s10, s12, s13): chi sta dove, il sole, il fiato, e come una regia di ep12 passa al set.
//
// Recitazione, tempi e voci sono quelli delle scene a strati (cel/), che restano come riserva.
// Il centro del cerchio è (0, 0). Rocco sta a −x, il Mastino a +x: la linea fra loro non si scavalca mai.

import { set as diRocco } from "../../../cel/cast/rocco/set";
import { set as diZara } from "../../../cel/cast/zara/set";
import { set as diMastino } from "../../../cel/cast/mastino/set";
import type { Cosa, Istante, Luce, Regia } from "../../../cel/motore/contratti";
import { clamp, lerp } from "../../../cel/motore/numeri";
import { type Recitazione, recita } from "../../../cel/recitazione";
import { type Obiettivo, vista } from "../../../cel/set/camera";
import { linea, soggetto } from "../../../cel/set/mosse";
import { type AttoreSet, type RegiaGiro, proietta } from "../../../cel/set/proietta";
import { fondaleFilm } from "../../../film/colori";
import { davanti } from "../cel/duello";

export const ROCCO = [-650, 0] as const;
export const MASTINO = [690, 0] as const;
/** Ferma fuori dal cerchio. */
export const ZARA = [-1290, 430] as const;
/** Dove si ferma alla spalla di Rocco, quando l'urto arriva. */
export const URTO = 90;
/** Tutti e due si guardano: qui l'angolo è quello vero, il tre quarti lo fa la camera. */
export const [VERSO_LUI, VERSO_ROCCO] = [1.42, -1.42];

/** Rocco a sinistra, il Mastino a destra. */
export const fra = (rx: number = ROCCO[0], mx: number = MASTINO[0]) => linea(soggetto(diRocco, [rx, 0], { corpo: VERSO_LUI }), soggetto(diMastino, [mx, 0], { corpo: VERSO_ROCCO }));

/** Il sole sta basso alle spalle di Rocco, un po' verso di noi: la sua ombra va verso il Mastino. */
const SOLE = -1.36;

/** Il fiato e la neve pestata, al loro posto nel mondo: `y` in su. */
export const nelMondo = (o: Obiettivo, tipo: "fiato" | "sbuffo", [x, y, z]: readonly [number, number, number], { grande = 1, ...dati }: { u: number; verso: 0 | 1 | -1; grande?: number }): Cosa => {
  const v = vista(o)(x, y, z);
  const Z = o.lente / o.lontana;
  return davanti(tipo, { ...dati, x: 960 + (v.x - 960) / Z, y: 540 + (v.y - 540) / Z, grande: (grande * v.k) / Z });
};

type Scena = Pick<Regia, "tagli" | "mondoDa" | "meteo" | "attori" | "velo"> & {
  obiettivo(i: Istante): Obiettivo;
  sfoca?: RegiaGiro["sfoca"];
  luce(i: Istante): Luce;
  /** quanto è lunga l'ombra */
  lunga: number;
  /** il fiato e la neve, con la camera di adesso */
  cose?(i: Istante, o: Obiettivo): Cosa[];
};
export function sulSet(id: string, { obiettivo, sfoca, lunga, cose, ...r }: Scena, recitazione: Recitazione = {}): Regia {
  const luogo = id < "s09" ? "giro_valico" : "giro_valico_sole";
  const base = recita({ ...r, luogo, fondale: fondaleFilm("ep12", id), tagli: r.tagli.map((q) => ({ ...q, primoPiano: false })), camera: () => ({ x: 960, y: 540, z: 1 }) }, recitazione);
  return proietta({
    ...base,
    corpi: { rocco: diRocco, zara: diZara, mastino: diMastino },
    peso: false,
    luogo,
    attori: (i) => base.attori(i) as AttoreSet[],
    ...(cose ? { cose: (i: Istante) => cose(i, obiettivo(i)) } : {}),
    obiettivo,
    sfoca,
    sole: { giro: SOLE, lunga, forza: lerp(0.3, 0.46, clamp(lunga / 2.4)) },
    luce: r.luce,
  });
}
