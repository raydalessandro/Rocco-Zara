// s28 · Coda (p.16): il lago a sera, largo, e sull'altra riva due puntini. Titolo, nero.
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { att, roccoSta, zaraSta } from "./vespro";

/** La riva lontana sta su un altro piano: la camera resta ferma, se no loro scivolano. */
const LORO = { x: 1830, y: 750, s: 0.062 };

export const regia: Regia = {
  luogo: "vespro_largo",
  fondale: "tramonto",
  cielo: 3,
  tagli: [{ fino: 99, primoPiano: false }],
  camera: () => ({ x: 2500, y: 890, z: 0.62 }),
  luce: () => LUCI.tramonto,
  meteo: () => ({ vento: 0.2, nebbia: 0.35, luccichii: 0.7 }),
  attori: (i) => [
    att("rocco", LORO, { ...roccoSta(i), yaw: 0.9, testaYaw: 0.8 }, { scala: LORO.s, bordo: 0.15 }),
    att("zara", { x: LORO.x + 58, y: LORO.y + 1 }, { ...zaraSta(i), yaw: 0.9, testaYaw: 0.8 }, { scala: LORO.s, bordo: 0.15 }),
  ],
};
