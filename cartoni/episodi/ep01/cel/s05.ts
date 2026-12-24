// s05 · L'Aperto (p.2): bassa tra due rocce. Quello che guarda lei; e poi lei che non smette.
import { TRA_LE_ROCCE } from "../../../cel/luoghi/soglia_aperto";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { quando } from "./incontro";
import { DIETRO_LA_ROCCIA, vita, zara } from "./zara_sola";
import { GIORNO, rigira } from "./rigiro";

const { x: X, y: Y } = TRA_LE_ROCCE;

function lei(i: Istante): PosaZara {
  const { t } = i;
  const [nome, , perche] = i.battute;
  const E = vita(i, [1.9, 9.5, 12.75]);
  const base: PosaZara = { ...E, acquattata: 1, yaw: 0.95, testaYaw: 0.8, testaPitch: -0.04, gx: 0.45, gy: -0.05, pup: 0.5, coda: 0.12 + 0.1 * Math.sin(t * 1.3) };
  if (i.taglio.n === 0) {
    // il muso sale piano da dietro la roccia
    const su = rampa(t, 0.3, quando(nome, "Ne conosceva"));
    return { ...base, collo: lerp(-0.45, 0.35, su), orecchie: [lerp(0.6, E.orecchie[0], su), lerp(0.6, E.orecchie[1], su)], sorpresa: 0.3 * su };
  }
  // gli occhi vanno via un momento, e tornano là
  const via = rampa(t, perche.da - 0.35, perche.da + 0.1) * (1 - rampa(t, quando(perche, "non riesco") - 0.4, quando(perche, "non riesco") + 0.3));
  const resta = rampa(t, quando(perche, "smettere"), perche.a + 0.4);
  return { ...base, collo: 0.35 + 0.1 * resta, testaYaw: lerp(0.62, 0.42, via), gx: lerp(0.5, -0.25, via), gy: lerp(-0.12, 0.35, via), pup: lerp(0.48, 0.62, resta), sorriso: 0.22 * resta, testaRoll: 0.05 * resta };
}

export const regia: Regia = popola(rigira(dopoAttesa("s05", {
  luogo: "soglia_aperto",
  fondale: "tardoPomeriggio",
  cielo: 4,
  tagli: [{ fino: 3.6 }, { fino: 8.65 }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1080, 1060, 1.3], a: [1130, 1040, 1.2], morbida: true },
        // quello che vede lei: niente, fino in fondo all'aria
        { da: [2050, 1010, 0.86], a: [2900, 985, 0.64], morbida: true },
        { da: [985, 1010, 1.75], a: [990, 985, 2.05], morbida: true },
      ]),
      i.mondo,
    ),
  luce: (i) => mescolaLuce(GIORNO, LUCI.tardoPomeriggio, [0.55, 0.75, 1][i.taglio.n]),
  meteo: () => ({ vento: 0.55 }),
  attori: (i) => (i.taglio.n === 1 ? [] : [zara(X, Y, lei(i), DIETRO_LA_ROCCIA)]),
  ombre: () => [],
}), [
  { chi: "zara", gesto: "allerta", su: "Ne conosceva" },
  { chi: "zara", gesto: "dubbio", su: "E allora perché", dopo: 0.3 },
]));
