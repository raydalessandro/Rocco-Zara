// s04 · Il vanto delle rive (p.3): Cervara scende di sasso in sasso e saluta; tre linci lo dicono annuendo; il ciuffo; Zara
// che lo vede.
import { MASSI, PIANO } from "../../../cel/luoghi/rivalba";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { balza, cervara, lince, quando, rocco, soloSotto, zara } from "./comune";

const ZARA = 5190;
const ROCCO = 5720;
const QUI = MASSI[6];
const TRE = [MASSI[0], MASSI[1], MASSI[2]];

function attori(i: Istante): Attore[] {
  const { t } = i;
  const [, qui, nome, , lecca, vide] = i.battute;
  if (i.taglio.n === 1) {
    const [a, b] = [quando(nome, "glielo"), nome.a];
    return TRE.map((m, k) => {
      const su = a + ((b - a) * k) / 3;
      const si = rampa(t, su, su + 0.22) - rampa(t, su + 0.3, su + 0.6);
      return lince(i, [5, 11, 2][k], m.x, m.y, { yaw: 0.5, testaYaw: 0.55, testaPitch: 0.26 * si, sorriso: 0.5, orecchie: [0.1 * si, 0.1 * si] });
    });
  }
  if (i.taglio.n === 2) {
    const g = quando(lecca, "un colpetto") - 0.35;
    const z = rampa(t, g, g + 0.4) - rampa(t, g + 1.1, g + 1.55);
    const liscia = z > 0.97 ? Math.sin((t - g) * 11) * 0.06 : 0;
    const storto = rampa(t, lecca.da - 2.2, lecca.da - 1.4) * (1 - rampa(t, g + 0.4, g + 1.1));
    return [cervara(i, QUI.x, QUI.y, { yaw: 0.6, testaYaw: lerp(0.5, 0.25, z), testaPitch: -0.05 + 0.1 * z, zampaAlCiuffo: z + liscia, ciuffi: [0.3 * storto, 0], gx: 0.3, sorriso: 0.15 })];
  }
  const su = rampa(t, vide.da - 0.2, vide.da + 0.5);
  if (i.taglio.n === 3) return [zara(i, ZARA, PIANO, { yaw: -0.55, testaYaw: -0.5, testaPitch: -0.05, gx: -0.5, gy: lerp(-0.2, -0.45, su) + 0.55 * rampa(t, vide.a - 0.9, vide.a - 0.2), pup: lerp(0.45, 0.6, su), testaRoll: 0.1 * rampa(t, quando(vide, "Non"), vide.a) })];
  // scende: quattro sassi senza fretta
  const s = balza(t, [MASSI[3], MASSI[4], MASSI[5], QUI], 1.1, 0.54, 0.5, 50, 1.15);
  const seduta = rampa(t, 4.5, 5.1);
  const posa = seduta > 0 ? { inPiedi: 1 - seduta, yaw: lerp(1.15, 0.7, seduta), testaYaw: lerp(1, 0.75, seduta) } : s.posa;
  const cenno = rampa(t, qui.da - 0.5, qui.da - 0.25) - rampa(t, qui.da - 0.2, qui.da + 0.2);
  return [
    rocco(i, ROCCO, PIANO, { testaPitch: 0.12 + 0.12 * cenno, gx: -0.5, gy: 0.35, sorriso: 0.4 }),
    zara(i, ZARA, PIANO, { yaw: -0.7, testaYaw: -0.75, gx: -0.4, gy: -0.15, sorriso: 0.1 }),
    cervara(i, s.x, s.y, { ...posa, testaPitch: 0.14 * cenno + (seduta > 0 ? 0 : (s.posa.testaPitch ?? 0)) }, { appoggia: s.appoggia }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "rivalba",
    fondale: fondaleFilm("ep03", "s04"),
    cielo: 1,
    mondoDa: 70,
    tagli: [{ fino: 7.8, primoPiano: false }, { fino: 13, primoPiano: false }, { fino: 21.9, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [4050, 870, 0.64], a: [5080, 820, 0.69], morbida: true },
          { da: [2110, 900, 0.86], a: [2110, 890, 0.94], morbida: true },
          { da: [QUI.x + 10, QUI.y - 340, 1.35], a: [QUI.x + 10, QUI.y - 400, 1.72], morbida: true },
          { da: [ZARA - 20, PIANO - 370, 1.6], a: [ZARA - 20, PIANO - 385, 1.8], morbida: true },
        ]),
        i.mondo,
      ),
    luce: (i) => soloSotto(luceFilm("ep03", "s04", i.t / i.durata)),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.25, nebbia: 0.12, luccichii: 0.5 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "dubbio", su: "Non seppe", dopo: 0.4 }] },
));
