// s28 · Coda (p.17): il lago fermo all'alba, e il titolo.
import type { Regia } from "../../../cel/motore/contratti";
import { camTra } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";

export const regia: Regia = {
  luogo: "vespro_largo",
  fondale: "albaLavata",
  cielo: 2,
  mondoDa: 950,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: (i) => camTra([2450, 940, 0.7], [2450, 880, 0.64], i.t / i.durata, true),
  luce: () => LUCI.albaLavata,
  meteo: () => ({ vento: 0.06, nebbia: 0.35 }),
  attori: () => [],
};
