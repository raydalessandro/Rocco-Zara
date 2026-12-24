// s07 · Un professionista (p.4): la gazza sul tetto col suo lampo verde, il ratto sotto che parla fitto. Lei segue un
// luccichio, lui fa sparire la cosa nelle foglie.
import { FALCATA_GIURATO } from "../../../cel/cast/giurato";
import { aScatti } from "../../../cel/cast/cecca/gesti";
import { TETTO } from "../../../cel/luoghi/forterocca_mercato";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { aPasso, alla, cecca, detta, muto, riccio, sorcio, va } from "./comune";

const C = { x: TETTO.x + 40, y: TETTO.y + 6 };
const S = { x: 1590, y: 1300 };
/** Il lampo verde nel becco: quando, e quanto dura. */
const lampo = (i: Istante) => { const u = (i.t - alla(i, "Una gazza")) / 1.1; return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const sua = detta(i, "professionista come me");
  const nasconde = rampa(t, sua.a + 1.2, sua.a + 2) - rampa(t, sua.a + 4, sua.a + 4.6);
  const luce = alla(i, "che è il modo");
  // si guarda intorno: scatti di qua e di là, mai due uguali
  const giro = [-0.9, 0.7, -0.2, 0.95, -0.7, 0.3, -1, 0.6][Math.floor(t * 1.15) % 8];
  const prima = [-0.9, 0.7, -0.2, 0.95, -0.7, 0.3, -1, 0.6][(Math.floor(t * 1.15) + 7) % 8];
  const occhi = lerp(prima, giro, clamp(((t * 1.15) % 1) * 4));
  const m = va(t, -1, 22, 1700);
  const [ax, ay] = [Math.sin(t * 9) * 5, Math.cos(t * 7) * 5];
  return [
    cecca(i, C.x, C.y, { yaw: 0.5, preda: t < luce - 0.4 ? 1 : 0, ...aScatti(t, [[0, { testaYaw: 0.5, testaPitch: 0.1 }], [2.6, { testaYaw: -0.4, testaPitch: 0.2 }], [4.4, { testaYaw: 0.4, testaPitch: 0 }], [7, { testaYaw: -0.6, testaPitch: 0.35 }], [luce, { testaYaw: 1.1, testaPitch: 0.25, cresta: 1, furba: 0.8 }], [luce + 1.8, { testaYaw: 1.2, testaPitch: 0.3, busto: 0.4, furba: 0.8 }]]) }, { appoggia: true }),
    muto(i, 2000 + m.d, 1262, { ...aPasso(m, 1.2, FALCATA_GIURATO), seme: 3 }),
    sorcio(i, S.x, S.y, {
      yaw: -0.35, testaYaw: occhi * (1 - nasconde), testaPitch: 0.05 + 0.4 * nasconde, gx: occhi, ritta: 1, china: 0.35 * nasconde,
      mani: [[-14 + ax, lerp(-92, -30, nasconde) + ay, 52], [14 - ax, lerp(-86, -26, nasconde) - ay, 52]], sorriso: 0.1, trema: 0.15,
    }),
    riccio(i, 2560, 1420, { seme: 3, yaw: 0.8, corda: 1 }),
  ];
}
function cose(i: Istante): Cosa[] {
  const l = lampo(i);
  return [
    { tipo: "scaglia", piano: "davanti", dati: { x: S.x - 74, y: S.y + 6, scala: 0.34, lampo: 0 } },
    ...(l > 0 ? [{ tipo: "scaglia", piano: "davanti", dati: { x: C.x + 44, y: C.y - 172, scala: 0.13, lampo: l, foglie: 0 } } as Cosa] : []),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "forterocca_mercato",
    fondale: "giorno",
    cielo: 4,
    mondoDa: 240,
    peso: true,
    terreno: true,
    tagli: [{ fino: 4.9, primoPiano: false }, { fino: 6.6, primoPiano: false }, { fino: 8.7, primoPiano: false }, { fino: 11.6, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [1760, 900, 0.7], a: [1720, 890, 0.74], morbida: true },
          { da: [C.x + 60, C.y - 110, 2], a: [C.x + 60, C.y - 115, 2.1], morbida: true },
          { da: [1640, 850, 0.86], a: [1640, 855, 0.88] },
          { da: [S.x, S.y - 150, 2.2], a: [S.x, S.y - 155, 2.3], morbida: true },
          { da: [1640, 850, 0.86], a: [1640, 855, 0.88] },
        ]),
        i.mondo,
      ),
    luce: (i) => luceFilm("ep05", "s07", i.t / i.durata),
    meteo: () => ({ vento: 0.2, luccichii: 0.6 }),
    attori,
    cose,
  },
  { vita: { sorcio: 0.3, cecca: 0.3 } },
));
