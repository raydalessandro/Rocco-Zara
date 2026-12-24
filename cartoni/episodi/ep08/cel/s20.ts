// s20 · Questa costa la fascia (p.15): l'orso guarda la fascia. Poi i musi si voltano, uno alla volta, verso un bordo: il
// tasso è lì, piccolo, in terza fila, che guarda l'uscita.
import { occhiAlleUscite } from "../../../cel/cast/tasso/gesti";
import { PIANO } from "../../../cel/luoghi/pietre_incise_lastra";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { TASSO, attorno } from "./cerchio";
import { FILM, da, dice, sta, tra } from "./comune";

function attori(i: Istante): Attore[] {
  const guarda = liscio(da(i, "Questa costa", -0.3, 0.8));
  const orso = sta(i, "orso", 1, 2300, 1225, { ritta: 1, fascia: 0, yaw: -0.1, testaYaw: tra(0.05, -0.4, guarda), testaPitch: tra(0, 0.36, guarda), gx: -0.2 * guarda, gy: 0.5 * guarda, triste: 0.6, sorriso: -0.25 }, { bocca: "giurato" });
  if (i.taglio.n === 0) return [...attorno(i, {}), orso];
  // uno, poi un altro, poi un altro
  const via = dice(i, "Il nome che tutti") - 0.1;
  const ORDINE = [5, 7, 3, 6, 0, 4, 1, 2];
  const u = i.t - via;
  return [
    ...attorno(i, {
      volta: (n) => liscio(rampa(u, ORDINE[n] * 0.3, ORDINE[n] * 0.3 + 0.55)),
      tasso: { ...occhiAlleUscite(i.t, via + 2.2), testaYaw: tra(-0.7, 0.85, liscio(rampa(u, 2.6, 3.3))), yaw: -0.3, sorriso: tra(0.45, 0.15, rampa(u, 1.5, 2.6)) },
    }),
    orso,
  ];
}
const cose = (): Cosa[] => [{ tipo: "fascia", piano: "davanti", dati: { x: PIANO.fascia[0], y: PIANO.fascia[1], posa: 1 } }];
export const regia: Regia = popola(recita(
  {
    ...FILM("s20"),
    luogo: "pietre_incise_lastra",
    mondoDa: 456,
    tagli: [{ fino: 4.75, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2200, 930, 0.95], a: [2170, 950, 1.02], morbida: true }, { da: [2820, 960, 0.8], a: [TASSO.x - 640, 960, 0.88], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.1 }),
    attori,
    cose,
  },
  { vita: 0.7 },
), { quanto: 0.2 });
