// s09 · Il peso prima (p.6): la piccola col fratellino in bocca; Zara fa il passo sul posto; la zampa si posa.
import { passoLince } from "../../../cel/cast/lince/posa";
import { passoZara } from "../../../cel/cast/zara/posa";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante } from "../../../cel/motore/contratti";
import { TAU, lerp, rampa } from "../../../cel/motore/numeri";
import { gira, type Attore, MASSI, PIANO, linceFerma, scena, zaraFerma } from "./comune";

const { b } = scena("s09");
const [trema, peso, zampa, provo] = b;
const ACCANTO = lerp(trema.da, trema.a, 0.55);
const PARLA = peso.da - 0.35;
const PROVA = provo.da - 0.55;
export const POSA = provo.da + 1.5;
const XP = 1262;
const XZ = 930;
const M = MASSI[0];

/** La piccola: sull'orlo; poi il peso va avanti, la zampa aspetta, si posa sul masso. */
function piccola(i: Istante): Attore {
  const { t } = i;
  const ok = rampa(t, zampa.da + 0.6, zampa.a); // smette di tremare mentre Zara parla
  const va = rampa(t, PROVA + 0.5, POSA);
  const x = lerp(XP, M.x - 60, va);
  const volo = Math.sin(Math.PI * va);
  const y = lerp(PIANO, M.y, va) - 46 * volo;
  const verso = rampa(t, ACCANTO + 1.3, ACCANTO + 1.9) * (1 - rampa(t, zampa.a, zampa.a + 0.5));
  return {
    chi: "lince",
    x,
    y,
    scala: 0.6,
    posa: {
      ...linceFerma(i, 1, 8, [3.3, 7.2, zampa.a + 0.3]),
      piccola: 1,
      porta: "cucciolo",
      yaw: 0.95,
      testaYaw: lerp(0.7, -0.8, verso),
      testaPitch: lerp(0.18, -0.05, Math.max(verso, ok)),
      trema: 1 - ok,
      sorpresa: 0.55 * (1 - ok),
      orecchie: [lerp(0.7, 0.05, ok), lerp(0.65, 0, ok)],
      leggero: 1,
      passo: passoLince(((x - XP) / 0.81) / 0.6, 0, 1) + 0.01,
      sorriso: 0.5 * rampa(t, POSA + 0.6, POSA + 1.4),
    },
  };
}
function zara(i: Istante): Attore {
  const { t } = i;
  const arriva = rampa(t, ACCANTO - 0.4, ACCANTO + 1.3);
  const x = lerp(XZ - 270, XZ, arriva);
  const cammina = arriva > 0 && arriva < 1;
  // il passo sul posto: lento, due volte, alle parole
  const sul = rampa(t, PARLA + 0.2, PARLA + 0.7) * (1 - rampa(t, zampa.a - 0.5, zampa.a + 0.2));
  const giro = ((zampa.a - peso.da) / 1.9) * TAU;
  const guarda = rampa(t, PARLA + 0.1, PARLA + 0.6);
  return {
    chi: "zara",
    x,
    y: PIANO + 12,
    posa: {
      ...zaraFerma(i, 1, [ACCANTO + 1.6, zampa.a + 0.5, provo.a]),
      yaw: 0.85,
      testaYaw: lerp(0.95, 0.75, guarda),
      testaPitch: 0.14,
      gy: 0.3,
      leggero: 1,
      sulPosto: rampa(t, ACCANTO + 1.3, ACCANTO + 1.6),
      passo: cammina ? passoZara((x - XZ) / 0.75, 0, 1) : giro * rampa(t, peso.da - 0.2, zampa.a),
      ampiezza: Math.max(1 - rampa(t, ACCANTO + 0.8, ACCANTO + 1.6), sul), // si ferma senza scatto
      sorriso: 0.25 * guarda + 0.35 * rampa(t, POSA + 0.5, POSA + 1.3),
      coda: 0.4,
    },
  };
}

export const regia = gira("s09", {
  luogo: "rivalba",
  cielo: 5,
  tagli: [
    { fino: ACCANTO, fuoco: "terra", primoPiano: false },
    { fino: PARLA, primoPiano: false },
    { fino: PROVA, primoPiano: false },
    { fino: POSA + 0.7, fuoco: "terra", primoPiano: false },
    { fino: 99, primoPiano: false },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1310, 1050, 1.75], a: [1320, 1060, 2.0], morbida: true },
        { da: [1230, 990, 1.05], a: [1210, 1000, 1.12], morbida: true },
        { da: [1120, 1010, 1.3], a: [1130, 1020, 1.45], morbida: true },
        { da: [1400, 1130, 2.2], a: [1450, 1130, 2.3], morbida: true },
        { da: [1330, 1010, 1.15], a: [1330, 1010, 1.08], morbida: true },
      ]),
      i.mondo,
    ),
  meteo: () => ({ vento: 0.35, piena: 0.93 }),
  attori: (i) => (i.taglio.n === 0 ? [piccola(i)] : [piccola(i), zara(i)]),
}, { gesti: [{ chi: "zara", gesto: "tenerezza", su: "tremava", dopo: 1.6 }, { chi: "lince", gesto: "sollievo", su: "Il masso non disse", dopo: 0.8 }, { chi: "zara", gesto: "sollievo", su: "Il masso non disse", dopo: 1.4 }] });
