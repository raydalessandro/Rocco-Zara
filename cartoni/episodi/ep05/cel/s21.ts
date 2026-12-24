// s21 · Vediamo per cosa (p.13): come s11, ma lui non si gira. Tre quarti, il corno dentro il quadro. È la prima volta.
import { MOLO } from "../../../cel/luoghi/conca_molo_nuovo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { alla, daLeonessa, detta, leonessa, muto, quadro, rocco, testa, va } from "./comune";
import { R, TIENE } from "./s20";

const L = { x: 1960, y: MOLO.piedi + 12 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = va(t, -1.6, 3.2, 900);
  const basta = detta(i, "Grande e basta");
  const colpo = rampa(t, basta.a - 0.2, basta.a + 0.4);
  // quasi: gli occhi vanno giù, e poi restano su
  const resta = rampa(t, alla(i, "non abbassò") - 0.3, alla(i, "non abbassò") + 0.8);
  const dice = detta(i, "Vediamo per cosa");
  const fine = rampa(t, dice.da - 0.2, dice.da + 0.6);
  return [
    muto(i, 1480, L.y - 34, { seme: 2, yaw: 0.8 }),
    leonessa(i, L.x - 900 + m.d, L.y, { ...daLeonessa(m, 1.1), testaYaw: 0.85, testaPitch: -0.06 * rampa(t, 1.4, 2.1), sorpresa: 0.35 * fine }),
    rocco(i, R.x, R.y, {
      ...TIENE, testaPitch: lerp(0.16, 0.05, resta), collo: lerp(10, -6, resta), gx: lerp(-0.2, -0.55, resta), gy: lerp(0.5 * colpo, -0.1, resta), pena: 0.45 * colpo * (1 - resta), pup: 0.54, sorriso: lerp(-0.1, 0.25, fine),
      orecchie: [lerp(0.25 + 0.35 * colpo, 0, resta), lerp(0.25 + 0.35 * colpo, 0, resta)],
    }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo_nuovo",
    fondale: "giorno",
    cielo: 11,
    mondoDa: 640,
    peso: true,
    terreno: true,
    tagli: [{ fino: 4.6, primoPiano: false }, { fino: 9.75, fuoco: "figure", primoPiano: false }, { fino: 11.55, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2560, 900, 0.76], a: [2560, 900, 0.78], morbida: true },
          quadro("orgoglio", [testa("rocco", R.x, R.y)], { verso: -1, stringe: 1.05 }),
          { da: [2560, 890, 0.82], a: [2560, 890, 0.82] },
          quadro("orgoglio", [testa("rocco", R.x, R.y)], { verso: -1, stringe: 1.16 }),
        ]),
        i.mondo,
      ),
    luce: (i) => luceFilm("ep05", "s21", i.t / i.durata),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "leonessa", gesto: "dubbio", su: "non abbassò", dopo: 0.4 }, { chi: "rocco", gesto: "fierezza", su: "Vediamo per cosa", dopo: 0.4, forza: 0.7 }] },
));
