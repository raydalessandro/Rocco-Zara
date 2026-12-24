// s17 · Ripara (p.11): la Leonessa contro il tramonto, i giurati in fila dietro. Rocco aspetta la sentenza a testa bassa; alla parola la alza.
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { luceFilm } from "../../../film/colori";
import { daLeonessa, detta, leonessa, muto, quadro, rocco, testa, va } from "./comune";

/** Lo stesso posto in s17 e s18. */
export const L = { x: 880, y: 1262 };
/** Lui nell'acqua bassa, più in basso di lei: in mezzo c'è il palo coricato. */
export const R = { x: 2700, y: 1530 };
export const BAGNATO = { acqua: 90, bagnato: 0.25 };
export const fila = (i: Istante): Attore[] => [300, 450, 600].map((x, n) => muto(i, x, 1216 + n * 6, { seme: n + 1, polsi: 3, yaw: 0.8, testaYaw: 0.85 }));
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, -0.6, 2.8, 320);
  const sentenza = detta(i, "Ripara");
  const alza = rampa(t, sentenza.da + 0.35, sentenza.da + 1.2);
  const chiede = detta(i, "Io? Ma io");
  return [
    ...fila(i),
    leonessa(i, L.x - 320 + m.d, L.y, { ...daLeonessa(m, 1.1), yaw: lerp(1.1, 0.85, rampa(t, 1.8, 2.5)), testaYaw: 0.8, testaPitch: 0.08 - 0.08 * alza, gx: 0.4, gy: 0.15 }),
    rocco(i, R.x, R.y, {
      ...BAGNATO,
      testaYaw: lerp(-0.9, -0.7, alza), testaPitch: lerp(0.44, 0.02, alza), collo: lerp(52, 0, alza), gx: -0.4 * alza, gy: lerp(0.9, -0.1, alza), pena: lerp(0.9, 0.6, alza), sorriso: -0.25, orecchie: [lerp(0.75, 0, alza), lerp(0.75, 0.05, alza)],
      pup: lerp(0.46, 0.6, alza), zampaAlta: 0.25 * rampa(t, chiede.da - 0.2, chiede.da + 0.2) * (1 - rampa(t, chiede.a, chiede.a + 0.5)),
    }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "conca_molo_rotto",
    fondale: "tramonto",
    cielo: 5,
    mondoDa: 500,
    peso: true,
    terreno: true,
    tagli: [{ fino: 5.95, primoPiano: false }, { fino: 9.6, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [1760, 940, 0.74], a: [1760, 940, 0.74] },
          quadro("orgoglio", [testa("leonessa", L.x, L.y, { dx: 200 })], { verso: 1, davanti: 0.6, testa: 0.36, su: 0.4 }),
          { da: [R.x - 420, 960, 0.95], a: [R.x - 420, 950, 1.02], morbida: true },
        ]),
        i.mondo,
      ),
    luce: (i) => luceFilm("ep05", "s17", i.t / i.durata),
    meteo: () => ({ vento: 0.15 }),
    attori,
  },
  { gesti: [{ chi: "leonessa", gesto: "fierezza", su: "alla prova", dopo: 0 }, { chi: "rocco", gesto: "allerta", su: "Ripara", dopo: 0.35 }] },
);
