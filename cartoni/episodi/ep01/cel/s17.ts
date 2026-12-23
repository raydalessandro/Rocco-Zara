// s17 · Lo guidò lei (p.14): il buio li prende sul crinale. «Vieni. C'è un posto.» E stavolta davanti va lei.
import { cammina, ombraSotto } from "../../../cel/cast/rocco/moto";
import { passoZara } from "../../../cel/cast/zara/posa";
import { luogo } from "../../../cel/luoghi/soglia_aperto/index";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { dopoAttesa } from "../attese";
import { ombraZara } from "./incontro";
import { NOTTE, att, roccoSta, zaraSta } from "./tempesta";
import { luceDi, rigira } from "./rigiro";

const terra = luogo.terra;
const XR = 3000;
const XZ = 2300;
const YAW = -1.15;
/** I passi del copione, al secondo. */
const RITMO = 1.84;
const AVANTI = 860;

function fila(i: Istante, t: number) {
  const da = i.taglio.da - 0.7;
  const durata = i.durata + 1.2 - da;
  return cammina(t, { da, durata, passi: Math.round(durata * RITMO), yaw: YAW });
}

function fermi(i: Istante): Attore[] {
  const { t } = i;
  const [buio, vieni, , posto] = i.battute;
  const R = roccoSta(i, [2.2, 5.1, 7.6]);
  const Z = zaraSta(i, [1.6, 7.7]);
  const cerca = Math.sin(rampa(t, buio.da + 0.6, buio.a) * Math.PI * 2);
  // si volta verso di lui; poi, con gli occhi, gli fa vedere dov'è
  const volta = rampa(t, vieni.da - 0.7, vieni.da - 0.1);
  const la = rampa(t, posto.da - 0.35, posto.da) * (1 - rampa(t, posto.a - 0.25, posto.a + 0.15));
  const sente = rampa(t, vieni.da, vieni.da + 0.5);
  return [
    att("rocco", XR, terra(XR), {
      ...R,
      testaYaw: lerp(-0.6 + 0.35 * cerca, -0.78, sente),
      testaPitch: lerp(0.08, 0.2, sente),
      gx: lerp(0.5 * cerca, -0.5, sente),
      gy: lerp(0, 0.5, sente),
      pena: lerp(0.8, 0.35, sente),
      vento: -0.7,
      bagnato: 0.4 * rampa(t, 6, 10),
      orecchie: [R.orecchie[0] + lerp(0.5, 0.1, sente), R.orecchie[1] + lerp(0.5, 0.1, sente)],
      salita: 0.06,
    }),
    att("zara", XZ, terra(XZ), {
      ...Z,
      inPiedi: 1,
      ampiezza: 0,
      yaw: -0.8,
      testaYaw: lerp(lerp(-0.7, -0.2, 0.5 + 0.5 * cerca), 0.62, volta) - 0.9 * la,
      testaPitch: lerp(0, -0.2, volta) + 0.16 * la,
      gx: lerp(-0.3, 0.45, volta) - 0.7 * la,
      gy: lerp(0, -0.45, volta) + 0.4 * la,
      collo: 0.3 * volta,
      sorriso: 0.3 * rampa(t, posto.da, posto.a),
      pup: 0.7,
      coda: 0.4,
      bagnato: 0.3 * rampa(t, 6, 10),
      orecchie: [Z.orecchie[0] + 0.4 * (1 - volta), Z.orecchie[1] + 0.4 * (1 - volta)],
    }),
  ];
}

function inCammino(i: Istante): Attore[] {
  const T = fila(i, i.t);
  const R = roccoSta(i, [11.2]);
  const Z = zaraSta(i, [12.2]);
  const x = XR - 260 + T.dx;
  const [os, od] = T.posa.orecchie ?? [0, 0];
  // un'occhiata indietro: c'è
  const g = rampa(i.taglio.u, 0.3, 0.5) * (1 - rampa(i.taglio.u, 0.72, 0.88));
  return [
    att("rocco", x, terra(x), { ...R, ...T.posa, testaYaw: -0.95, testaPitch: 0.24 + (T.posa.testaPitch ?? 0), gx: -0.4, gy: 0.5, pena: 0.2, sorriso: 0.1, vento: -0.8, bagnato: 0.5, salita: 0.06, orecchie: [os + 0.25, od + 0.25] }),
    att("zara", x - AVANTI, terra(x - AVANTI), {
      ...Z,
      inPiedi: 1,
      passo: passoZara(-T.dx / Math.sin(1.2)) + 0.001,
      ampiezza: 0.95 * T.vivo,
      yaw: -1.2,
      testaYaw: lerp(-1.1, 0.45, g),
      testaPitch: lerp(0, -0.12, g),
      gx: lerp(-0.3, 0.4, g),
      gy: lerp(0, -0.3, g),
      coda: 0.8,
      pup: 0.72,
      sorriso: 0.2,
      bagnato: 0.4,
      orecchie: [0.2, 0.2],
    }),
  ];
}

export const regia: Regia = rigira(dopoAttesa("s17", {
  luogo: "soglia_aperto",
  fondale: "notteTempesta",
  cielo: 1,
  mondoDa: 230,
  tagli: [{ fino: 5.45 }, { fino: 9.95, fuoco: "figure" }, { fino: 99 }],
  camera(i) {
    const { n, u } = i.taglio;
    if (n === 0) return respiro({ x: lerp(2700, 2640, u), y: lerp(985, 1000, u), z: lerp(0.62, 0.72, u) }, i.mondo);
    if (n === 1) return respiro({ x: lerp(2500, 2480, u), y: lerp(930, 940, u), z: lerp(1.2, 1.36, u) }, i.mondo);
    const x = XR - 260 + fila(i, i.t).dx;
    return respiro({ x: x - 400, y: 985, z: 0.77 }, i.mondo);
  },
  luce: (i) => mescolaLuce(mescolaLuce(luceDi("s16")({ t: 0, durata: 1 }), NOTTE, 0.45), mescolaLuce(NOTTE, LUCI.notteTempesta, 0.25), rampa(i.t, 0, 6)),
  meteo: (i) => ({ vento: 0.8, verso: -1, pioggia: 0.4 * rampa(i.t, 6, 12) }),
  attori: (i) => (i.taglio.n < 2 ? fermi(i) : inCammino(i)),
  ombre(i) {
    const x = i.taglio.n < 2 ? XR : XR - 260 + fila(i, i.q).dx;
    const z = i.taglio.n < 2 ? XZ : x - AVANTI;
    return [...ombraSotto(x, terra(x), YAW), ...ombraZara(z, terra(z))];
  },
}), [
  { chi: "rocco", gesto: "sollievo", su: "un posto", dopo: 0.5, forza: 0.6 },
]);
