// s22 · La piena stanca (p.16): l'alba grigia, l'acqua che scende, una cesta vuota rimasta su un tetto di canne.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { quando, scena } from "./comune";

const { durata, b } = scena("s22");
const TETTO = quando(b[0], "e trovò") - 0.35;
/** Scende piano, e non smette: si vede dalla riva che si allunga. */
export const piena = (t: number) => lerp(0.56, 0.44, t / durata);

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "albaFredda",
  cielo: 9,
  tagli: [{ fino: TETTO, primoPiano: false }, { fino: 99, luogo: "rivalba", sfuma: 1.2, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [{ da: [2500, 960, 0.66], a: [2350, 975, 0.74], morbida: true }, { da: [900, 830, 1.15], a: [880, 850, 1.25], morbida: true }]), i.mondo),
  // grigia, e poi meno grigia
  luce: (i) => mescolaLuce(mescolaLuce(LUCI.notteLuna, LUCI.albaFredda, 0.45), LUCI.albaFredda, rampa(i.t, 0.5, durata)),
  meteo: (i) => ({ vento: 0.12, nebbia: 0.5, piena: i.taglio.n ? 0.62 : piena(i.t) }),
  attori: () => [],
  cose: (i) => (i.taglio.n ? [{ tipo: "cesta", dati: { x: 742, y: 748, gira: 0.78, scala: 0.85 } }] : []),
};
