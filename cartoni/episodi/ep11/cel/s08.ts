// s08 · Il mio turno è oggi (p.7): Bissa sull'orlo, vicinissima all'orecchio di un mastino. Lui guarda dritto. Lei se ne va. Lui guarda dritto.
import { fondaleFilm } from "../../../film/colori";
import { LOGGIA } from "../../../cel/luoghi/anguicorte_mercato_grande";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { bissa, limone, mastino, va, vaETorna } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s08");
const VIA = T.fine("Ditelo ad Artiglio") + 0.25;
const X = 3300;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const arriva = va(t, 0.2, 1.5, 330);
  const esce = va(t, VIA + 0.35, 2.6, 1500);
  const giu = rampa(t, VIA, VIA + 0.4);
  const fila = t < 1.9 ? 1 - rampa(t, 1.4, 1.9) : giu;
  // un'occhiata sola, quando lei non può vederla
  const occhio = vaETorna(t, VIA + 1.5, VIA + 1.65, VIA + 2.3, VIA + 2.5);
  return [
    mastino(i, X, 1262, { seme: 1, ritta: 1, yaw: 0, testaYaw: 0, testaPitch: -0.02, gx: -0.8 * occhio, orecchie: [0.3 * rampa(t, 1.6, 2.2) * (1 - giu), 0.05], sorriso: -0.15, pup: 0.4 }),
    bissa(i, X + 450 - arriva.d + esce.d, LOGGIA.piano - 4, {
      yaw: lerp(-1.1, 1.25, giu), testaYaw: lerp(-1, 1.25, giu), testaPitch: 0.28 * (1 - giu), striscia: Math.max(0.15, fila), alzata: lerp(0.62, 0.7, giu),
      onda: (-arriva.d + esce.d) / 60, lingua: vaETorna(t, 1.95, 2, 2.1, 2.2), rabbia: 0.35, sorriso: 0.15,
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_mercato_grande",
    fondale: fondaleFilm("ep11", "s08"),
    cielo: 3,
    mondoDa: 526,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    // la camera non si muove: è lui che non si volta. Alla fine appena più vicino a lui
    camera: (i) => respiro(camTra([X + 90, 740, 1.55], [X + 20, 740, 1.75], rampa(i.t, VIA + 0.6, i.durata), true), i.mondo),
    luce: (i) => limone("s08", i.t / i.durata),
    meteo: () => ({ vento: 0.12, piena: 1 }),
    attori,
  },
  { vita: { mastino: 0.15, bissa: 1 } },
), { quanto: 0.2 });
