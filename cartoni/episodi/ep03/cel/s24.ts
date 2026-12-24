// s24 · La cosa sotto il gesto (p.16): lo stesso colpetto del primo giorno, ma più vicino. La zampa trema un poco.
import { sentiero } from "../../../cel/luoghi/rivalba_sentiero";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { batti, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, cervara, quando, va, zara } from "./comune";

const LEI = 2640;
const ZARA = 2130;
const suolo = (x: number) => sentiero(x) + 50;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const [ferma, vide] = i.battute;
  const m = va(t, -1.5, 5, 520);
  const siede = rampa(t, 3.5, 4.3);
  const g = quando(ferma, "sistemarsi") + 0.3;
  const fine = quando(vide, "la cosa sotto") + 0.6;
  const z = rampa(t, g, g + 0.7) - rampa(t, fine, fine + 0.9);
  // da vicino si vede: non è vezzo, è una zampa che trema
  const trema = z > 0.95 ? 0.035 * Math.sin(t * 17) + 0.02 * Math.sin(t * 27) : 0;
  const liscia = z > 0.95 ? 0.05 * Math.sin((t - g) * 5) : 0;
  const capisce = rampa(t, vide.a - 1.9, vide.a - 0.3);
  return [
    zara(i, ZARA - 520 + m.d, suolo(ZARA), { ...alPasso(m, 1.1), inPiedi: 1, involto: 0, yaw: 1.0, testaYaw: 0.85, testaPitch: -0.03 + 0.05 * capisce, testaRoll: 0.09 * capisce, gx: 0.4, pup: lerp(0.52, 0.64, capisce), sorriso: 0.12 * capisce, chiuso: Math.max(0.03, batti(t, [3.2])) }),
    cervara(i, LEI - 520 + m.d, suolo(LEI), {
      ...alPasso(m, 1.15), inPiedi: 1 - siede, yaw: lerp(1.15, 0.55, siede), testaYaw: lerp(1, 0.4, siede),
      testaPitch: -0.02 + 0.1 * z, zampaAlCiuffo: z + trema + liscia, ciuffi: [1 - rampa(t, g + 1.2, fine), 0.1], gx: 0.2, gy: 0.3 * z, sorriso: 0, triste: 0.7 * z, chiuso: Math.max(0.05, batti(t, [g + 2.2])),
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "rivalba_sentiero",
    fondale: fondaleFilm("ep03", "s24"),
    cielo: 6,
    mondoDa: 800,
    tagli: [{ fino: 4.7, primoPiano: false }, { fino: 9.7, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2340, 900, 0.7], a: [2420, 910, 0.8], morbida: true },
          { da: [LEI + 10, suolo(LEI) - 400, 1.75], a: [LEI + 10, suolo(LEI) - 415, 2.05], morbida: true },
          { da: [ZARA + 90, suolo(ZARA) - 400, 1.5], a: [ZARA + 90, suolo(ZARA) - 415, 1.7], morbida: true },
        ]),
        i.mondo,
      ),
    luce: (i) => luceFilm("ep03", "s24", i.t / i.durata),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.1, nebbia: 0.4 }),
    attori,
  },
  { gesti: [{ chi: "cervara", gesto: "malinconia", su: "sistemarsi", dopo: 0.6, forza: 0.7 }, { chi: "zara", gesto: "malinconia", su: "la cosa sotto", dopo: 0.5, forza: 0.6 }] },
), { quanto: 0.4 });
