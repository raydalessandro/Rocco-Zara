// s03 · Il mulo grigio (p.3): il basto che conosciamo, di spalle. L'inchino da servizio al graduato. Poi di nuovo al registro.
import { fondaleFilm } from "../../../film/colori";
import { REGISTRO, TERRA } from "../../../cel/luoghi/anguicorte_varco";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { cammino, gira, limone, mastino, mulo } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s03");
const VICINO = T.quando("e il turno era") + 0.1;
const DAVANTI = T.quando("Il mulo s'inchinò") - 0.35;
const INCHINO = T.quando("inchinò") - 0.1;
const BASTA = T.quando("prima ancora");
const X = 1760;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const largo = i.taglio.n === 0;
  // il graduato arriva, passa in rassegna, e se ne va senza rispondere
  const arriva = cammino("guardia", t, DAVANTI - 2.4, 3, -1000);
  const via = cammino("guardia", t, BASTA + 0.5, 5, 1400);
  const giro = rampa(t, BASTA, BASTA + 0.8);
  const giu = rampa(t, INCHINO, INCHINO + 1.3) * (1 - rampa(t, BASTA - 0.4, BASTA + 0.9));
  // chino sul registro finché non s'inchina, poi di nuovo: il muso basso, mai di spalle (la criniera da dietro non regge)
  const volta = rampa(t, DAVANTI - 0.1, DAVANTI + 0.05) * (1 - rampa(t, BASTA + 1, BASTA + 2));
  return [
    mastino(i, largo ? 2930 : 3060, 1262, { seme: 3, ritta: 1, yaw: 0.1, testaYaw: -0.1 }),
    ...(largo ? [mastino(i, 3290, 1262, { seme: 2, ritta: 1, yaw: -0.2, testaYaw: -0.2 })] : []),
    mulo(i, X, 1330, { yaw: lerp(0.95, 1.15, volta), testaYaw: lerp(0.8, 1.1, volta), testaPitch: lerp(0.42, 0.1, volta), inchino: giu, gy: lerp(0.7, 0.4, volta), orecchie: [0.1, 0.1] }),
    mastino(i, 3790 + arriva.dx + via.dx, TERRA + 60, { seme: 1, yaw: lerp(-1.25, 1.25, giro), testaYaw: lerp(-1.2, 1.2, giro), testaPitch: -0.08, ...gira(t, BASTA, BASTA + 0.8, t < BASTA ? arriva.posa : via.posa) }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_varco",
    fondale: fondaleFilm("ep11", "s03"),
    cielo: 3,
    mondoDa: 440,
    peso: true,
    terreno: true,
    tagli: [{ fino: VICINO, primoPiano: false }, { fino: DAVANTI, fuoco: "figure", primoPiano: false, sfuma: 0.8 }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [2620, 920, 0.62], a: [2500, 920, 0.65], morbida: true },
      { da: [X + 20, REGISTRO.y - 20, 1.35], a: [X + 20, REGISTRO.y - 30, 1.45], morbida: true },
      { da: [2280, 1000, 0.84], a: [2260, 995, 0.87], morbida: true },
    ]), i.mondo),
    luce: (i) => limone("s03", i.t / i.durata),
    meteo: () => ({ vento: 0.15, piena: 0.2 }),
    attori,
  },
  { vita: 0.7 },
), { quanto: 0.6 });
