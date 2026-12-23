// s27 · Coda (p.16): l'inquadratura di s20, vuota, sotto la luna. Il palo maestro dritto.
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { CAMERA } from "./s20";

export const regia: Regia = {
  luogo: "conca_molo_nuovo",
  fondale: "notteLuna",
  cielo: 6,
  mondoDa: 830,
  peso: true,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: () => CAMERA,
  luce: () => LUCI.notteLuna,
  meteo: () => ({ vento: 0.08 }),
  attori: () => [],
};
