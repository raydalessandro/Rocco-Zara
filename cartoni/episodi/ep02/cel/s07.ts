// s07 · Rocco dormiva da fermo (p.3): in piedi nella luna, enorme.
import { dorme, ombraSotto } from "../../../cel/cast/rocco/moto";
import { FUORI, TANA } from "../../../cel/luoghi/vespro_tana";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { att, dormeZara, luceLago, ombraDi } from "./vespro";

export const regia: Regia = popola(recita({
  luogo: "vespro_tana",
  fondale: fondaleFilm("ep02", "s07"),
  peso: true,
  inerzia: true,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [FUORI.x + 90, 890, 1.12], a: [FUORI.x + 200, 890, 0.84], morbida: true }]), i.mondo),
  luce: (i) => luceLago(i, "s07"),
  meteo: () => ({ vento: 0.1, nebbia: 0.25, luccichii: 0.3 }),
  attori: (i) => [att("rocco", { x: FUORI.x, y: 1260 }, { ...dorme(i.t, 0.85), fiato: 0 }), att("zara", { x: TANA.bocca.x, y: 1252 }, dormeZara(i, 1))],
  ombre: () => [...ombraSotto(FUORI.x, 1260, 0.85), ombraDi(TANA.bocca.x, 1252, 240)],
// il fumo nei boschi no: di notte, accanto al muso di Rocco, pare il suo fiato
}), { quanto: 0.4, senza: ["fumo"] });
