// s01 · Il verso della folaga (p.1): i titoli sul lago nella nebbia, poi giù fino a chi chiama.
import { respiro, camTra } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { lerp, liscio, clamp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { att, cenno, ciglia, luceLago, quando } from "./vespro";

const X = 2280;
/** Il verso viene prima delle parole che lo raccontano. */
const chiama = (t: number, da: number) => Math.max(cenno(t, da, 0.6), cenno(t, da + 0.75, 0.7));

export const regia: Regia = popola(recita({
  luogo: "vespro_largo",
  fondale: fondaleFilm("ep02", "s01"),
  peso: true,
  inerzia: true,
  cielo: 3,
  tagli: [{ fino: 99, primoPiano: false }],
  camera(i) {
    const u = liscio(clamp((i.t - 2.6) / (quando(i, "quello della") - 2.6)));
    return respiro(camTra([2420, 880, 0.64], [X + 40, ACQUA - 50, 2.5], u), i.mondo);
  },
  luce: (i) => luceLago(i, "s01"),
  meteo: (i) => ({ vento: 0.12, nebbia: lerp(0.95, 0.55, rampa(i.t, 2, 9)), luccichii: 0.15 }),
  attori(i) {
    const verso = quando(i, "con un verso");
    const ancora = quando(i, "quando arriva");
    const c = Math.max(chiama(i.t, verso + 0.3), cenno(i.t, ancora + 0.4, 0.7));
    // dopo aver chiamato si volta verso il bosco: arriva qualcuno
    const sente = rampa(i.t, ancora - 0.5, ancora + 0.1);
    return [att("folaga", { x: X + ondeggia(i.mondo * 0.3, 2) * 10, y: ACQUA + 40 }, { yaw: 0.95, testaYaw: lerp(0.7, 1.15, sente), testaPitch: -0.08 * c, chiama: c, chiuso: ciglia(i, "folaga", [6.2, 9.4]) })];
  },
}));
