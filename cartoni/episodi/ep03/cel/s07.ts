// s07 · Il suo passo suonava (p.6): Zara scatta di pietra in pietra, veloce. A ogni sasso, un suono piccolo.
import { MASSI, PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cervara, galoppa, quando, soloSotto, zara } from "./comune";

const VIA = { x: 1230, y: PIANO };
const ARRIVO = { x: 5090, y: PIANO };
const STRADA = [VIA, ...MASSI, ARRIVO];
const salto = (i: Istante) => galoppa(i.t, STRADA, i.battute[1].da + 0.15, 0.31, 0.12, 52, 1.25);

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [passo, corre] = i.battute;
  if (i.taglio.n === 0) {
    // Cervara dice i massi con lo sguardo; Zara si abbassa, pronta
    const pronta = rampa(t, passo.a - 0.6, passo.a + 0.5);
    return [
      cervara(i, 640, PIANO, { yaw: 0.8, testaYaw: lerp(0.35, 0.95, rampa(t, 2.6, 3.4)), testaPitch: -0.05 }),
      zara(i, VIA.x, VIA.y, { inPiedi: 1, yaw: 1.1, testaYaw: lerp(1, 0.9, pronta), testaPitch: 0.1 * pronta, acquattata: 0.55 * pronta, coda: 0.4 * pronta, gy: 0.1 }),
    ];
  }
  if (i.taglio.n === 1) {
    const s = salto(i);
    return [zara(i, s.x, s.y, { ...s.posa, chiuso: 0.05 }, { appoggia: s.appoggia })];
  }
  // arrivata: il fiato, poi lo sente anche lei
  const sa = rampa(t, quando(corre, "Poco"), quando(corre, "Poco") + 0.8);
  return [zara(i, ARRIVO.x, ARRIVO.y, { inPiedi: 1, yaw: 0.75, testaYaw: lerp(0.7, -0.55, rampa(t, quando(corre, "Ma il suo") + 0.3, quando(corre, "suonava"))), resp: Math.sin(t * 5.5), testaPitch: 0.1 * sa, gy: 0.35 * sa, orecchie: [0.1 + 0.5 * sa, 0.1 + 0.5 * sa], sorriso: lerp(0.45, -0.2, sa) })];
}
export const regia: Regia = popola(recita(
  {
    luogo: "rivalba",
    fondale: fondaleFilm("ep03", "s07"),
    cielo: 3,
    mondoDa: 210,
    tagli: [{ fino: 7.5, primoPiano: false }, { fino: 11.7, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => {
      if (i.taglio.n === 0) return respiro(camTra([1260, 930, 0.72], [1380, 940, 0.86], i.taglio.u, true), i.mondo);
      if (i.taglio.n === 1) return { x: lerp(1330, 4980, rampa(i.t, i.battute[1].da - 0.2, i.battute[1].da + 3.6)) + 60, y: 960, z: 0.84 };
      return respiro(camTra([5080, 790, 1.3], [5070, 760, 1.5], i.taglio.u, true), i.mondo);
    },
    luce: (i) => soloSotto(luceFilm("ep03", "s07", i.t / i.durata)),
    voluti: [{ da: 8, a: 11.8, perche: "la corsa sui massi: ogni atterraggio la abbassa di colpo" }],
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.2, nebbia: 0.1, luccichii: 0.7 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "imbarazzo", su: "Poco", dopo: 0.4 }] },
));
