// Attorno alla pietra segnata, sul set (s23, s24): chi sta dove, il sole, e come una regia di ep01 passa al set.
//
// Recitazione, tempi e voci sono quelli delle scene a strati (cel/), che restano come riserva.
// La pietra è (0, 0): Zara a −x, Rocco a +x. La linea fra loro non si scavalca mai.

import { set as diRocco } from "../../../cel/cast/rocco/set";
import { set as diZara } from "../../../cel/cast/zara/set";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import { type Nota, recita } from "../../../cel/recitazione";
import type { Obiettivo } from "../../../cel/set/camera";
import { linea, soggetto } from "../../../cel/set/mosse";
import { type AttoreSet, proietta } from "../../../cel/set/proietta";
import { fondaleFilm } from "../../../film/colori";
import { luceDi } from "../cel/rigiro";

const ZARA = [-450, 0] as const;
const ROCCO = [350, 0] as const;
/** Quanto sono voltati davvero: il tre quarti lo fa la camera. */
export const [LEI, LUI] = [1.3, -1.42];
export const DUE = linea(soggetto(diZara, ZARA, { corpo: LEI }), soggetto(diRocco, ROCCO, { corpo: LUI }));

/** Nella versione a strati lui sta a tre quarti: qui il corpo e la testa si voltano della differenza. */
export const rocco = (p: PosaRocco): Attore => ({ chi: "rocco", x: ROCCO[0], y: ROCCO[1], posa: { ...p, yaw: LUI, testaYaw: (p.testaYaw ?? 0) - 0.6 }, bordo: 0.9 });
export const zara = (p: PosaZara): Attore => ({ chi: "zara", x: ZARA[0], y: ZARA[1], posa: { ...p, yaw: LEI, testaYaw: (p.testaYaw ?? 0) + 0.65 }, bordo: 0.9 });

type Scena = Pick<Regia, "tagli" | "mondoDa" | "attori"> & { obiettivo(i: Istante): Obiettivo; sfoca(i: Istante): number };
export function sulSet(id: "s23" | "s24", { obiettivo, sfoca, ...r }: Scena, gesti: readonly Nota[]): Regia {
  const luogo = "giro_conca";
  const base = recita({ ...r, cielo: 2, luogo, fondale: fondaleFilm("ep01", id), luce: luceDi(id), tagli: r.tagli.map((q) => ({ ...q, primoPiano: false })), camera: () => ({ x: 960, y: 540, z: 1 }) }, { gesti });
  // il sole è a destra, dietro di loro: l'ombra viene verso di noi
  return proietta({ ...base, corpi: { rocco: diRocco, zara: diZara }, luogo, attori: (i) => base.attori(i) as AttoreSet[], obiettivo, sfoca, sole: { giro: 2.3, lunga: 0.75, forza: 0.34 }, luce: luceDi(id), peso: false, inerzia: true });
}
