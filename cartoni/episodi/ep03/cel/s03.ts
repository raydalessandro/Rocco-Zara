// s03 · A una piccola, niente (p.2): Rocco, coi piedi nel lago, tiene su la testa del molo mentre due linci lavorano; Zara
// guarda. Poi lei da sola: la gente le passa accanto.
import { MOLO } from "../../../cel/luoghi/rivalba_molo";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { nellAcqua } from "../../../cel/cast/rocco/moto";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, lince, quando, rocco, soloSotto, va, zara } from "./comune";

const Y = MOLO.y;
const ZARA = 3120;
const IN_ACQUA = { yaw: 1.1, testaYaw: 1, acqua: 215, gx: 0.4, gy: 0.1, sorriso: 0.45 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, uno] = i.battute;
  const piccola = quando(uno, "A una piccola");
  if (i.taglio.n === 0) {
    const spinge = 0.5 + 0.5 * Math.sin(t * 1.3);
    return [
      lince(i, 5, 2450, Y, { yaw: -1.1, testaYaw: -0.95, testaPitch: 0.3, gy: 0.6, inPiedi: 1, acquattata: 0.25 }),
      lince(i, 2, 2760, Y, { yaw: -0.5, testaYaw: -0.95, testaPitch: 0.05 }),
      zara(i, ZARA, Y, { yaw: -0.65, testaYaw: -0.75, gx: -0.4, sorriso: 0.2 }),
      rocco(i, 1480, nellAcqua(MOLO.acqua + 6, IN_ACQUA), { ...IN_ACQUA, testaPitch: 0.02 - 0.03 * spinge, spinta: 0.15 * spinge, chiuso: 0.12 + 0.12 * spinge }, { appoggia: false }),
    ];
  }
  const m = va(t, piccola - 1.6, 5.2, -1500);
  const giu = rampa(t, uno.a - 1.6, uno.a - 0.6);
  return [
    lince(i, 11, 3910 + m.d, Y - 34, { ...alPasso(m, -1.15), sorriso: 0.1 }),
    zara(i, ZARA, Y, { yaw: -0.3, testaYaw: lerp(-0.5 + 1.0 * rampa(t, piccola - 1.2, piccola - 0.2) - 1.2 * rampa(t, piccola + 0.2, piccola + 1.2), -0.15, giu), testaPitch: 0.14 * giu, gx: 0, gy: 0.3 * giu, sorriso: 0.1 - 0.25 * giu, orecchie: [0.35 * giu, 0.35 * giu] }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "rivalba_molo",
    fondale: fondaleFilm("ep03", "s03"),
    cielo: 1,
    mondoDa: 60,
    tagli: [{ fino: 4.5, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2180, 930, 0.68], a: [2230, 940, 0.76], morbida: true }, { da: [ZARA - 10, 920, 1.1], a: [ZARA - 10, 900, 1.3], morbida: true }]), i.mondo),
    luce: (i) => soloSotto(luceFilm("ep03", "s03", i.t / i.durata)),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.25, nebbia: 0.15, luccichii: 0.5 }),
    attori,
    ombre: (i) => attori(i).flatMap((a) => (a.chi === "rocco" ? [{ x: a.x + 40, y: MOLO.acqua + 8, a: 400, b: 24, forza: 0.7 }] : [])),
  },
  { gesti: [{ chi: "zara", gesto: "malinconia", su: "per ora, niente", dopo: 0.4 }] },
));
