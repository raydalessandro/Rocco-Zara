// s13 · Un rinoceronte dappertutto (p.10): Rocco si mette di traverso. L'acqua sale, gira, cerca. Non passa.
import { POSE, cammina, nellAcqua } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { VARCO } from "../../../cel/luoghi/rive_basse";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { batti, lerp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { type Attore, NOTTE, pausa, pelo, quando, roccoFermo, scena } from "./comune";

const { b } = scena("s13");
const [entro, sale] = b;
/** «La corrente lo prese in pieno»: qui arriva il colpo. */
export const COLPO = quando(entro, "in pieno");
const RESTA = pausa(entro, sale);
const LARGO = quando(sale, "trovò");
export const piena = (t: number) => lerp(0.7, 0.86, rampa(t, COLPO - 1, LARGO + 2));
const X = VARCO.x;

/** Di traverso: l'acqua gli arriva sull'altro fianco, e lui ci si appoggia contro. */
export function diTraverso(i: Istante, acqua: number, forza = 1): PosaRocco {
  const onda = 0.82 + 0.18 * ondeggia(i.mondo * 1.4, 3);
  return {
    ...POSE.traverso,
    bagnato: 0.35,
    acqua: acqua + 4 * ondeggia(i.mondo * 1.1, 5),
    corrente: -0.6 * onda * forza,
    spinta: -(0.3 + 0.35 * onda) * forza,
    resp: Math.sin(i.mondo * 1.5),
    bocca: i.bocca("rocco"),
  };
}

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "notteTempesta",
  cielo: 9,
  tagli: [{ fino: RESTA, primoPiano: false }, { fino: LARGO, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera(i) {
    const c = perTaglio(i, [
      { da: [2150, 960, 0.8], a: [1960, 980, 0.9], morbida: true },
      { da: [1700, 1010, 1.3], a: [1960, 1050, 1.3], morbida: true },
      { da: [1960, 960, 0.86], a: [2060, 940, 0.72], morbida: true },
    ]);
    return scossa(respiro(c, i.mondo), i.t, COLPO, 16, 1);
  },
  luce: () => NOTTE,
  meteo: (i) => ({ vento: 0.45, piena: piena(i.t) }),
  attori(i): Attore[] {
    const { t } = i;
    const fine = COLPO - 0.7;
    const c = cammina(t, { da: -1.4, durata: fine + 1.4, passi: 9, yaw: -1.2 });
    const tot = cammina(99, { da: -1.4, durata: fine + 1.4, passi: 9, yaw: -1.2 }).dx;
    const acqua = lerp(95, 172, rampa(t, COLPO - 1.5, LARGO + 1.5));
    const messo = rampa(t, fine - 0.3, COLPO);
    const urto = rampa(t, COLPO, COLPO + 0.18) * (1 - rampa(t, COLPO + 0.3, COLPO + 1.4));
    const R = roccoFermo(i, -1);
    const T = diTraverso(i, acqua, rampa(t, COLPO - 0.2, COLPO + 0.5));
    // l'acqua cerca: sopra, sotto; lui la segue con l'orecchio e basta
    const posa: PosaRocco = {
      ...R,
      ...T,
      yaw: lerp(-1.2, -1.32, messo),
      passo: c.posa.passo,
      pianta: messo,
      testaYaw: lerp(-1.05, -1.12, messo),
      testaPitch: 0.16 + 0.16 * urto + 0.5 * (c.posa.testaPitch ?? 0),
      sorriso: -0.15 * messo,
      pena: 0.15 + 0.25 * urto,
      orecchie: [lerp(0.05, 0.6, messo), lerp(0.05, 0.6, messo) + 0.12 * ondeggia(i.mondo * 3, 2)],
      chiuso: Math.max(0.12 * messo, 0.85 * urto, batti(t, [RESTA + 1.6, LARGO + 1.2])),
    };
    return [{ chi: "rocco", x: X + c.dx - tot + 26 * urto, y: nellAcqua(pelo(piena(t)), posa), posa }];
  },
  cose(i) {
    const prima = 1 - rampa(i.q, COLPO - 0.4, COLPO);
    const urto = rampa(i.q, COLPO, COLPO + 0.25) * (1 - rampa(i.q, COLPO + 0.6, COLPO + 2.2));
    const y = pelo(piena(i.t));
    return [
      { tipo: "spruzzi", piano: "dietro", dati: { x: X, y: y - 16, largo: 760, alto: 120, forza: prima, seme: 5 } },
      // dietro la schiena l'acqua sbatte e non passa
      { tipo: "spruzzi", piano: "dietro", dati: { x: X + 40, y: y - 170, largo: 900, alto: 190 + 170 * urto, forza: 1 - prima, seme: 9 } },
    ];
  },
};
