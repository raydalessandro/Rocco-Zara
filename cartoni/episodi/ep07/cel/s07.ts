// s07 · Ogni parola al suo posto (p.5): il tasso, pulito, passa da una squadra all'altra; sempre un poco coperto da qualcuno,
// mai al centro. Dice le parole giuste, e gli occhi vanno alla strada.
import { passoDi } from "../../../cel/cast/orso/posa";
import { FALCATA_TASSO, GIUNTE, occhiAlleUscite } from "../../../cel/cast/tasso/gesti";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, sta, va } from "./comune";

const vicini = { scala: 1.35 };
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) {
    const m = va(i.t, -1, i.taglio.a + 2.4, 1250);
    return [
      sta(i, "stambecco", 3, 1560, 1290, { yaw: 0.9, seme: 2, testaYaw: 0.4, testaPitch: 0.1 }),
      sta(i, "riccio", 4, 2230, 1300, { yaw: 0.5, seme: 1, corda: 1, testaYaw: -0.3 }),
      sta(i, "tasso", 1, 1250 + m.d, 1345, { yaw: 1.25, testaYaw: 1, ritta: 0, passo: passoDi(m.d, FALCATA_TASSO), ampiezza: m.vivo }),
      // davanti: la schiena di chi lavora, che lo copre un momento
      sta(i, "giurato", 5, 1930, 1500, { yaw: -2.3, testaYaw: -2.2, seme: 2, testaPitch: 0.2 }, vicini),
      sta(i, "capocava", 2, 2560, 1500, { yaw: -2.5, testaYaw: -2.2, testaPitch: 0.15 }, vicini),
    ];
  }
  const via = dice(i, "Nessuna accusa");
  const guarda = i.t > via ? occhiAlleUscite(i.t, via + 0.9) : { gx: 0.15, gy: 0 };
  const ancora = occhiAlleUscite(i.t, dice(i, "si assestano"));
  const giunge = da(i, "Per il bene", -0.5, 0.7);
  return [
    sta(i, "riccio", 4, 3330, 1310, { yaw: -0.7, testaYaw: -0.75, seme: 1, corda: 1, testaPitch: -0.12 }),
    sta(i, "tasso", 1, 2960, 1330, { yaw: 0.35, testaYaw: 0.25, mani: GIUNTE, opera: giunge, gx: guarda.gx! + (i.t > via ? ancora.gx! : 0), gy: guarda.gy }),
    sta(i, "capocava", 2, 2690, 1450, { yaw: 2.4, testaYaw: 2.2, testaPitch: -0.05 }, { scala: 1.15 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s07"),
    luogo: "argine",
    mondoDa: 130,
    tagli: [{ fino: 4.95, primoPiano: false }, { fino: 99, primoPiano: false, fuoco: "figure" }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [1900, 1060, 0.86], a: [2120, 1060, 0.86] },
          { da: [3090, 1140, 1.55], a: [3080, 1130, 1.63], morbida: true },
        ]),
        i.mondo,
      ),
    meteo: () => ({ vento: 0.15, nebbia: 0.2, piena: 0.2 }),
    attori,
  },
  { vita: { tasso: 0.45 }, gesti: [{ chi: "riccio", gesto: "dubbio", su: "si assestano", dopo: 0.6 }] },
), { quanto: 0.2 });
