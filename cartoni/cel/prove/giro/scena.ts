// cartoni/cel/prove/giro/scena.ts — la prova: Rocco e Zara recitano di fronte, e la camera gira attorno a loro.
//
//   npm run cartone:cel -- --prova cartoni/cel/prove/giro/scena.ts [--foglio 16]
//
// Le parole e le voci sono quelle di ep01 (s14). Tutto è scritto nel mondo: chi guarda chi non cambia quando
// la camera si sposta. Il video esce muto: le voci e la musica le mette sotto suono.py, che legge gli stessi tempi.

import battute from "../../../episodi/ep01/voce/battute.json";
import { set as diRocco } from "../../cast/rocco/set";
import { set as diZara } from "../../cast/zara/set";
import type { PosaRocco } from "../../cast/rocco/posa";
import type { PosaZara } from "../../cast/zara/posa";
import type { Attore, Istante, Prova, Regia } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { lerp, liscio, rampa } from "../../motore/numeri";
import { type Voce, boccaDi } from "../../motore/ripresa";
import { recita } from "../../recitazione";
import { type Obiettivo, verso } from "../../set/camera";
import { proietta } from "../../set/proietta";
import tempi from "./tempi.json";

const G = Math.PI / 180;
type Clip = Record<string, { chi: string; testo: string; durata: number; file: string; bocca: string }>;
const VOCI: Voce[] = tempi.voci.map(({ clip, da }) => {
  const c = (battute.clip as Clip)[clip];
  return { chi: c.chi, testo: c.testo, durata: c.durata, da, clip: c as unknown as Voce["clip"] };
});
const [PICCOLA, GIOVANE, ANCHIO, NOME_R, NOME_Z] = VOCI;
const TAGLI = tempi.tagli;

// ---------------------------------------------------------------- il posto --
const ROCCO: [number, number] = [-420, -30];
const ZARA: [number, number] = [390, 90];
/** da che parte è girato il corpo: tutti e due un poco verso l'altro */
const CORPO = { rocco: 22 * G, zara: -18 * G };
const A_LEI = verso(ROCCO, ZARA);
const A_LUI = verso(ZARA, ROCCO);

/** Il viso, di fronte e poi verso l'altro: `u` è quanto si è voltato. */
const testa = (corpo: number, altro: number, u: number) => lerp(corpo * 0.25, altro * 0.86, u);

function lui(i: Istante): PosaRocco {
  const { t } = i;
  const guarda = rampa(t, 0.9, 1.7);
  // nel giro finale alza il muso e guarda lontano, poi torna su di lei
  const lontano = rampa(t, TAGLI[2] + 1.2, TAGLI[2] + 2.2) * (1 - rampa(t, TAGLI[2] + 6.6, TAGLI[2] + 7.6));
  const timido = rampa(t, ANCHIO.da + 0.55, ANCHIO.da + 1.1) * (1 - rampa(t, NOME_R.da - 0.3, NOME_R.da));
  const contento = rampa(t, NOME_Z.da + 0.2, NOME_Z.da + 0.9);
  return {
    yaw: CORPO.rocco,
    testaYaw: lerp(testa(CORPO.rocco, A_LEI, guarda) - 22 * G * timido, 8 * G, lontano),
    testaPitch: 0.06 + 0.2 * guarda * (1 - lontano) + 0.07 * timido - 0.12 * lontano,
    gx: 0.42 * guarda * (1 - lontano) + 0.4 * timido,
    gy: 0.45 * guarda * (1 - lontano) + 0.1 * timido,
    bocca: i.bocca("rocco"),
    sorriso: 0.3 + 0.15 * rampa(t, GIOVANE.da + 1, GIOVANE.da + 1.6) - 0.15 * timido + 0.4 * contento,
    felice: 0,
    pena: 0.2 * timido,
    pup: 0.54,
    orecchie: [0.08 + 0.25 * timido, 0.08 + 0.25 * timido],
    resp: Math.sin(t * 1.9),
  };
}
function lei(i: Istante): PosaZara {
  const { t } = i;
  const guarda = rampa(t, PICCOLA.da + 0.35, PICCOLA.da + 1.05);
  const lontano = rampa(t, TAGLI[2] + 2, TAGLI[2] + 3) * (1 - rampa(t, TAGLI[2] + 7.3, TAGLI[2] + 8.2));
  const fiera = rampa(t, GIOVANE.da - 0.35, GIOVANE.da + 0.1) * (1 - rampa(t, GIOVANE.da + 1.4, GIOVANE.da + 2.2));
  const contenta = rampa(t, NOME_R.da + 0.5, NOME_R.da + 1.2);
  return {
    yaw: CORPO.zara,
    testaYaw: lerp(testa(CORPO.zara, A_LUI, guarda), -6 * G, lontano),
    testaPitch: -0.02 - 0.2 * guarda * (1 - lontano) - 0.05 * fiera - 0.04 * lontano,
    gx: -0.4 * guarda * (1 - lontano),
    gy: -0.42 * guarda * (1 - lontano),
    bocca: i.bocca("zara"),
    sorriso: 0.25 - 0.1 * fiera + 0.45 * contenta,
    collo: 0.15 + 0.45 * fiera,
    gonfia: 0.12 * fiera,
    pup: 0.46,
    orecchie: [0, 0],
    resp: Math.sin(t * 2.3 + 1),
  };
}

const mondo = recita(
  {
    luogo: "giro_prova",
    tagli: [{ fino: TAGLI[0], primoPiano: false }, { fino: TAGLI[1], primoPiano: false }, { fino: TAGLI[2], primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: () => ({ x: 960, y: 540, z: 1 }),
    luce: () => LUCI.giorno,
    attori: (i): Attore[] => [
      { chi: "rocco", x: ROCCO[0], y: ROCCO[1], posa: lui(i) },
      { chi: "zara", x: ZARA[0], y: ZARA[1], posa: lei(i) },
    ],
  } satisfies Regia,
  { gesti: [{ chi: "zara", gesto: "fierezza", su: "giovane" }] },
);

// --------------------------------------------------------------- la camera --
const misto = (a: Obiettivo, b: Obiettivo, u: number): Obiettivo => ({
  giro: lerp(a.giro, b.giro, u),
  lontana: lerp(a.lontana, b.lontana, u),
  alta: lerp(a.alta, b.alta, u),
  mira: [lerp(a.mira[0], b.mira[0], u), lerp(a.mira[1], b.mira[1], u)],
  guarda: lerp(a.guarda, b.guarda, u),
  lente: lerp(a.lente, b.lente, u),
});
/** Le mosse: una per taglio. */
const MOSSE: readonly [Obiettivo, Obiettivo][] = [
  // tutti e due di fronte, e la camera passa da un lato all'altro
  [
    { giro: -20 * G, lontana: 2750, alta: 430, mira: [-20, 0], guarda: 385, lente: 2050 },
    { giro: 30 * G, lontana: 2500, alta: 370, mira: [-20, 0], guarda: 385, lente: 2050 },
  ],
  // dalla spalla di lei: Rocco in faccia
  [
    { giro: 58 * G, lontana: 2050, alta: 400, mira: [-190, 0], guarda: 400, lente: 2350 },
    { giro: 50 * G, lontana: 1900, alta: 390, mira: [-190, 0], guarda: 410, lente: 2350 },
  ],
  // e dalla parte di lui: Zara in faccia
  [
    { giro: -52 * G, lontana: 1950, alta: 310, mira: [270, 60], guarda: 285, lente: 2500 },
    { giro: -44 * G, lontana: 1800, alta: 300, mira: [290, 60], guarda: 285, lente: 2500 },
  ],
  // il giro intero, senza stacchi
  [
    { giro: -20 * G, lontana: 2650, alta: 420, mira: [-20, 0], guarda: 385, lente: 2000 },
    { giro: 340 * G, lontana: 2650, alta: 420, mira: [-20, 0], guarda: 385, lente: 2000 },
  ],
];

const girata = proietta({
  corpi: { rocco: diRocco, zara: diZara },
  ...mondo,
  obiettivo(i) {
    const [a, b] = MOSSE[i.taglio.n];
    return misto(a, b, i.taglio.n === 1 || i.taglio.n === 2 ? i.taglio.u : lerp(i.taglio.u, liscio(i.taglio.u), 0.8));
  },
  luce: () => LUCI.giorno,
  sole: { giro: -140 * G, lunga: 0.85, forza: 0.5 },
  sfoca: (i) => (i.taglio.n === 1 || i.taglio.n === 2 ? 5 : 1.6),
});

/** Le voci di questa prova, date a chi chiede l'istante. */
const conVoci = (i: Istante): Istante => ({ ...i, bocca: (chi) => boccaDi(VOCI, chi, i.t), battute: VOCI.map((v) => ({ chi: v.chi, testo: v.testo, da: v.da, a: v.da + v.durata })) });
export const regia: Regia = {
  ...girata,
  camera: (i) => girata.camera(conVoci(i)),
  luce: (i) => girata.luce(conVoci(i)),
  attori: (i) => girata.attori(conVoci(i)),
  cose: (i) => girata.cose!(conVoci(i)),
};
export const prova: Prova = { durata: tempi.durata, regia };
