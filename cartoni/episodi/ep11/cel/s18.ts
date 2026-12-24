// s18 · Il silenzio è finito (p.15): il Mercante fermo. Finalmente li guarda in faccia. Tra una frase e l'altra, la prima pausa della sua vita.
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cammina } from "../../../cel/cast/rocco/moto";
import { TERRA } from "../../../cel/luoghi/anguicorte_lontana";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { alPasso, mercante, rocco, va, vaETorna, zara } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s18");
const LUI = T.fine("Il tuo silenzio") + 0.35;
const LORO = T.quando("Il silenzio è finito") - 0.5;
const VANNO = T.quando("E la strada") - 0.3;
const [M, R, Z] = [2300, 3560, 3080];
const CAMMINO = { da: VANNO - 0.6, durata: 7, passi: 14, yaw: 1.25 };

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  // si volta: per la prima volta il muso è verso di loro, e verso di noi
  const volta = rampa(t, 0.7, 1.7);
  const giu = vaETorna(t, LUI + 0.2, LUI + 0.9, LORO + 0.1, LORO + 0.6);
  const lui = mercante(i, M, TERRA, { yaw: lerp(1.15, 0.65, volta), testaYaw: lerp(1.1, n === 3 ? 0.75 : 0.3, volta), testaPitch: 0.04 + 0.12 * giu, gx: 0.2 * volta, gy: 0.5 * giu, sorriso: lerp(0.1, -0.15, volta), pup: 0.52, mastica: 0, orecchie: [0.1, 0.1] });
  if (n === 1 || n === 2) return [lui];
  if (n === 0)
    return [
      lui,
      zara(i, Z, TERRA + 60, { yaw: -0.8, testaYaw: -0.85, testaPitch: -0.22, gy: -0.3, orecchie: [0.05, 0.05], sorriso: -0.1 }),
      rocco(i, R + 60, TERRA + 10, { yaw: -0.95, testaYaw: -0.85, testaPitch: 0.04, gx: -0.3, pena: 0.35, sorriso: 0, orecchie: [0.1, 0.1] }),
    ];
  const r = cammina(t, CAMMINO);
  const z = va(t, CAMMINO.da, CAMMINO.durata, 1080);
  const saluta = vaETorna(t, VANNO + 1.6, VANNO + 2, VANNO + 3, VANNO + 3.6);
  return [
    lui,
    rocco(i, 3150 + r.dx, TERRA + 10 + r.dy, { ...r.posa, testaYaw: lerp(1.1, 0.2, saluta), testaPitch: 0.15 + (r.posa.testaPitch ?? 0), pena: 0.3, sorriso: 0.1, gx: -0.4 * saluta }, { scala: r.scala }),
    zara(i, 3660 + z.d, TERRA + 70, { ...alPasso(z, 1.2), orecchie: [0.05, 0.05] }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_lontana",
    fondale: fondaleFilm("ep11", "s18"),
    cielo: 1,
    mondoDa: 690,
    peso: true,
    terreno: true,
    tagli: [
      { fino: T.quando("Il tuo silenzio") - 0.35, primoPiano: false },
      { fino: LUI, fuoco: "figure", primoPiano: false },
      { fino: VANNO, fuoco: "figure", primoPiano: false },
      { fino: 99, primoPiano: false },
    ],
    camera: (i) => respiro(perTaglio(i, [
      { da: [2980, 930, 0.68], a: [2980, 930, 0.68] },
      { da: [M + 330, TERRA - 700, 1.45], a: [M + 330, TERRA - 705, 1.5], morbida: true },
      { da: [M + 330, TERRA - 705, 1.5], a: [M + 330, TERRA - 715, 1.75], morbida: true },
      // accanto a lui lo spazio dove i due se ne vanno
      { da: [3150, 930, 0.66], a: [3250, 930, 0.63], morbida: true },
    ]), i.mondo),
    luce: (i) => luceFilm("ep11", "s18", i.t / i.durata),
    meteo: () => ({ vento: 0.2 }),
    attori,
  },
  { gesti: [{ chi: "mercante", gesto: "malinconia", su: "pagato meglio", dopo: 0.8 }] },
), { quanto: 0.25 });
