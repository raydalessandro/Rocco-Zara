// s14 · Come i ciuffi (p.10): la zampa va all'orecchio da sola. Zara la guarda, e la testa le si piega appena.
import { ALTO, MASSI } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cervara, quando, soloSotto, zara } from "./comune";

const SOTTO = MASSI[2];
function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, belli, cosi, non] = i.battute;
  // il gesto parte prima delle parole, e resta su quando sono finite
  const g = belli.a + 0.1;
  const z = rampa(t, g, g + 0.6) - rampa(t, cosi.a + 0.5, cosi.a + 1.3);
  const torna = rampa(t, belli.da - 0.4, belli.da + 0.2);
  const via = rampa(t, cosi.a - 0.2, cosi.a + 0.8);
  const piega = rampa(t, quando(non, "Era una cosa"), quando(non, "Era una cosa") + 1.4);
  return [
    zara(i, SOTTO.x, SOTTO.y, { yaw: 0.5, testaYaw: 0.62, testaPitch: -0.12, gx: 0.4, gy: lerp(-0.4, -0.3, piega), testaRoll: -0.17 * piega, orecchie: [0.1 * piega, -0.03], sorriso: 0 }),
    cervara(i, ALTO.x, ALTO.y, {
      yaw: 0.4,
      testaYaw: lerp(-0.45, 0.3, torna) - 0.15 * via,
      testaPitch: lerp(0.08, -0.12, torna) + 0.14 * via,
      gx: lerp(-0.3, 0.2, torna) - 0.5 * via,
      gy: 0.3 * via,
      zampaAlCiuffo: z > 0.97 ? z + 0.05 * Math.sin((t - g) * 9) : z,
      sorriso: lerp(0.05, 0.25, torna) - 0.25 * via,
    }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "rivalba",
    fondale: fondaleFilm("ep03", "s14"),
    cielo: 2,
    mondoDa: 424,
    tagli: [{ fino: 10, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [ALTO.x + 10, ALTO.y - 330, 1.2], a: [ALTO.x + 10, ALTO.y - 390, 1.6], morbida: true },
          { da: [SOTTO.x - 10, SOTTO.y - 375, 1.5], a: [SOTTO.x, SOTTO.y - 390, 1.78], morbida: true },
        ]),
        i.mondo,
      ),
    luce: (i) => soloSotto(luceFilm("ep03", "s14", i.t / i.durata)),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.12, nebbia: 0.3, luccichii: 0.45 }),
    attori,
  },
  { gesti: [{ chi: "cervara", gesto: "fierezza", su: "Belli", dopo: 0.1, forza: 0.7 }, { chi: "cervara", gesto: "esita", su: "io lo so fare", dopo: 0.8 }, { chi: "zara", gesto: "dubbio", su: "Non era una risposta", dopo: 0.4, forza: 0.6 }] },
);
