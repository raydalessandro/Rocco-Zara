// s14 · Trovata (p.8): piccolissimo in mezzo a una piazza vuota, la sacca sopra la testa. Fermi fino in fondo all'eco.
import { PIAZZA } from "../../../cel/luoghi/orlo_mercato";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, detta, fagotto, luceDi } from "./comune";

const X = PIAZZA.x;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const su = rampa(t, 0.7, 1.3);
  const cosa = alla(i, "non sapeva cosa");
  const guarda = rampa(t, detta(i, "TROVATA").a + 0.5, detta(i, "TROVATA").a + 1) * (1 - rampa(t, detta(i, "Ho trovato").da - 0.5, detta(i, "Ho trovato").da));
  const fiero = rampa(t, detta(i, "Ho trovato").da - 0.3, detta(i, "Ho trovato").da + 0.3);
  // il muso quasi di profilo: più frontale, il braccio alzato gli copre un occhio
  return [fagotto(i, X, PIAZZA.y - 70, { ritta: 1, sacca: su, yaw: 1, testaYaw: 1.05 + guarda * 0.2 * Math.sin((t - cosa) * 2.6), testaPitch: -0.08, coda: lerp(0.5, 1, su), ciuffo: 0.7, sorpresa: 0.5 * guarda, sorriso: 0.8 * fiero }, { appoggia: true })];
}
export const regia: Regia = recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s14"),
    cielo: 2,
    mondoDa: 280,
    peso: true,
    terreno: true,
    tagli: [{ fino: 8.5, primoPiano: false }, { fino: 11.7, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => perTaglio(i, [{ da: [X, 900, 0.66], a: [X, 900, 0.66] }, { da: [X, 1090, 1.7], a: [X, 1090, 1.75] }, { da: [X, 890, 0.62], a: [X, 890, 0.62] }]),
    meteo: () => ({ vento: 0.3 }),
    attori,
    cose: (): Cosa[] => [{ tipo: "slitta", piano: "dietro", dati: { x: X, y: PIAZZA.y, scala: 0.8, carico: 0 } }],
  },
  {},
);
