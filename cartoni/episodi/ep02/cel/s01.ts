// s01 · Il verso della folaga (p.1): i titoli sul lago nella nebbia, poi giù fino a chi chiama.
import { respiro, camTra } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { lerp, liscio, clamp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { att, cenno, ciglia, quando } from "./vespro";

const X = 2280;
/** Il verso viene prima delle parole che lo raccontano. */
const chiama = (t: number, da: number) => Math.max(cenno(t, da, 0.6), cenno(t, da + 0.75, 0.7));

export const regia: Regia = {
  luogo: "vespro_largo",
  fondale: "albaFredda",
  cielo: 3,
  tagli: [{ fino: 99, primoPiano: false }],
  camera(i) {
    const u = liscio(clamp((i.t - 2.6) / (quando(i.battute[0], "quello della") - 2.6)));
    return respiro(camTra([2420, 880, 0.64], [X + 60, ACQUA - 70, 1.9], u), i.mondo);
  },
  luce: () => LUCI.albaFredda,
  meteo: (i) => ({ vento: 0.12, nebbia: lerp(0.95, 0.55, rampa(i.t, 2, 9)), luccichii: 0.15 }),
  attori(i) {
    const [v] = i.battute;
    const verso = quando(v, "con un verso");
    const ancora = quando(v, "quando arriva");
    const c = Math.max(chiama(i.t, verso + 0.3), cenno(i.t, ancora + 0.4, 0.7));
    // dopo aver chiamato si volta verso il bosco: arriva qualcuno
    const sente = rampa(i.t, ancora - 0.5, ancora + 0.1);
    return [att("folaga", { x: X + ondeggia(i.mondo * 0.3, 2) * 10, y: ACQUA + 40 }, { yaw: 0.95, testaYaw: lerp(0.7, 1.15, sente), testaPitch: -0.08 * c, chiama: c, chiuso: ciglia(i, "folaga", [6.2, 9.4]) })];
  },
};
