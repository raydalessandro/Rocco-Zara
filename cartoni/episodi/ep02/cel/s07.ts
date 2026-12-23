// s07 · Rocco dormiva da fermo (p.3): in piedi nella luna, enorme.
import { dorme, ombraSotto } from "../../../cel/cast/rocco/moto";
import { FUORI, TANA } from "../../../cel/luoghi/vespro_tana";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { att, dormeZara, ombraDi } from "./vespro";

export const regia: Regia = {
  luogo: "vespro_tana",
  fondale: "notteLuna",
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [FUORI.x + 90, 890, 1.12], a: [FUORI.x + 200, 890, 0.84], morbida: true }]), i.mondo),
  luce: () => LUCI.notteLuna,
  meteo: () => ({ vento: 0.1, nebbia: 0.25, luccichii: 0.3 }),
  attori: (i) => [att("rocco", { x: FUORI.x, y: 1260 }, dorme(i.t, 0.85)), att("zara", { x: TANA.bocca.x, y: 1252 }, dormeZara(i, 1))],
  ombre: () => [...ombraSotto(FUORI.x, 1260, 0.85), ombraDi(TANA.bocca.x, 1252, 240)],
};
