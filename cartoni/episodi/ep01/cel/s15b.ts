// s15b · Dove passo io, passi tu (p.11): Zara si mette davanti, e Rocco dietro, un passo alla volta. Quasi niente si rompe.
import { cammina, ombraSotto } from "../../../cel/cast/rocco/moto";
import { passoZara } from "../../../cel/cast/zara/posa";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { FINE_PASSI, RIVA, canneAttorno, ombraZara, quando, rocco, roccoSta, zara, zaraSta } from "./incontro";
import { luceDi, rigira } from "./rigiro";

const YAW = -1.1;
const DAVANTI = 2;
const GIUNCO = 3;
/** Lei gli gira attorno, dal lato nostro, e si ferma davanti al suo muso. */
const PARTE = FINE_PASSI + 900;
const ARRIVA = FINE_PASSI - 820;
/** Dopo, in fila: lui parte da qui, dove le canne sono ancora in piedi. */
const FILA = 3560;
const LEI_AVANTI = 720;
/** I passi del copione: uno e 28 al secondo. */
const RITMO = 1.28;

const via = (i: Istante) => i.battute[1].da - 0.35;
const giunta = (i: Istante) => i.battute[2].da - 0.05;
const rotto = (i: Istante) => i.battute[4].da + 0.1;

/** La corsa di lei, dallo stacco alla frenata. */
function corsa(i: Istante, t: number) {
  const v = clamp((t - via(i)) / (giunta(i) - via(i)));
  const fatto = v < 0.72 ? v / 0.86 : (0.72 + (v - 0.72) - ((v - 0.72) * (v - 0.72)) / 0.56) / 0.86;
  return { x: lerp(PARTE, ARRIVA, fatto), y: RIVA + 78, strada: (PARTE - ARRIVA) * fatto, v };
}

/** La fila: Rocco cammina piano, coi passi del copione, e si blocca quando il giunco fa crac. */
function fila(i: Istante, t: number) {
  const da = i.taglio.n === DAVANTI ? i.taglio.da - 0.6 : i.taglio.da - 2.4;
  const a = i.taglio.n === DAVANTI ? i.taglio.a + 1 : rotto(i) + 0.05;
  const passi = Math.max(1, Math.round((a - da) * RITMO));
  return cammina(t, { da, durata: a - da, passi, yaw: YAW });
}

function insieme(i: Istante): Attore[] {
  const { t } = i;
  const [rane, , zitto] = i.battute;
  const C = corsa(i, t);
  const E = roccoSta(i, [2.2, 5.3, 8.95]);
  // le rane tacciono: lui guarda di qua e di là, mortificato; poi segue lei con gli occhi
  const cerca = Math.sin(rampa(t, rane.da, rane.a + 0.4) * Math.PI * 2);
  const segue = rampa(t, via(i) + 0.35, giunta(i));
  const capito = rampa(t, zitto.a - 0.1, zitto.a + 0.4);
  const r = rocco(
    FINE_PASSI,
    {
      ...E,
      yaw: YAW,
      passo: cammina(-1, { da: 0, durata: 1, passi: 4, yaw: YAW }).posa.passo,
      testaYaw: lerp(-0.75 + 0.3 * cerca, -0.92, segue),
      testaPitch: lerp(0.2, 0.24, segue) + 0.1 * Math.sin(Math.PI * capito),
      gx: lerp(0.5 * cerca, -0.5, segue),
      gy: lerp(0.35, 0.6, segue),
      pena: lerp(0.8, 0.3, capito),
      sorriso: lerp(-0.2, 0.45, capito),
      orecchie: [E.orecchie[0] + lerp(0.65, 0.05, segue), E.orecchie[1] + lerp(0.6, 0.05, segue)],
    },
    { y: RIVA },
  );
  if (t < via(i) - 0.05) return [r];
  const Z = zaraSta(i, [7.9]);
  const gira = rampa(t, giunta(i) - 0.35, giunta(i) + 0.15);
  const frena = rampa(C.v, 0.72, 0.86) * (1 - rampa(t, giunta(i) - 0.05, giunta(i) + 0.3));
  return [
    r,
    zara(
      C.x,
      {
        ...Z,
        inPiedi: 1,
        corsa: 0.8,
        passo: passoZara(C.strada, 0.8) + 0.001,
        ampiezza: 1 - rampa(C.v, 0.8, 1),
        frena,
        yaw: lerp(-1.25, -0.95, gira),
        // si volta a guardarlo da sopra la spalla
        testaYaw: lerp(-1.2, 0.72, gira),
        testaPitch: lerp(0, -0.2, gira),
        gx: lerp(-0.3, 0.45, gira),
        gy: lerp(0, -0.45, gira),
        coda: 0.8,
        collo: 0.4 * gira,
        sorriso: 0.35 * gira,
      },
      { y: C.y },
    ),
  ];
}

function inFila(i: Istante): Attore[] {
  const { t } = i;
  const T = fila(i, t);
  const [os, od] = T.posa.orecchie ?? [0, 0];
  const fermo = i.taglio.n === GIUNCO ? rampa(t, rotto(i), rotto(i) + 0.15) : 0;
  const E = roccoSta(i, [11.6, 14.1, 17.4]);
  const Z = zaraSta(i, [12.4, 18.0]);
  const x = FILA + T.dx;
  // un'occhiata indietro, a metà strada
  const guarda = i.taglio.n === DAVANTI ? rampa(t, quando(i.battute[3], "enorme"), quando(i.battute[3], "attento")) * (1 - rampa(t, quando(i.battute[3], "e non si"), quando(i.battute[3], "ruppe"))) : fermo;
  const passata = -T.dx;
  return [
    zara(
      x - LEI_AVANTI,
      {
        ...Z,
        inPiedi: 1,
        passo: passoZara(passata / Math.sin(1.2)) + 0.001,
        ampiezza: 0.9 * T.vivo,
        yaw: -1.2,
        testaYaw: lerp(-1.15, 0.6, guarda),
        testaPitch: lerp(0.02, -0.15, guarda),
        gx: lerp(-0.3, 0.45, guarda),
        gy: lerp(0, -0.35, guarda),
        coda: 0.8,
        sorriso: 0.4,
      },
      { y: RIVA },
    ),
    rocco(
      x,
      {
        ...E,
        ...T.posa,
        // attentissimo a dove mette le zampe
        testaYaw: -0.92,
        testaPitch: 0.3 + 0.5 * (T.posa.testaPitch ?? 0) - 0.05 * fermo,
        gx: -0.35,
        gy: 0.85,
        pena: 0.25 + 0.5 * fermo,
        sorriso: 0.1 - 0.3 * fermo,
        orecchie: [os + 0.25 + 0.5 * fermo, od + 0.25 + 0.5 * fermo],
      },
      { y: RIVA },
    ),
  ];
}

export const regia: Regia = popola(rigira({
  luogo: "soglia_riva",
  cielo: 1,
  mondoDa: 103,
  tagli: [{ fino: 4.6, primoPiano: false }, { fino: 9.5, primoPiano: false }, { fino: 15.65, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera(i) {
    if (i.taglio.n >= DAVANTI) {
      const x = FILA + fila(i, i.t).dx;
      // alle zampe, dove si rompe; poi su, alle due facce
      const su = rampa(i.t, rotto(i) + 0.35, rotto(i) + 1.5);
      return respiro(i.taglio.n === DAVANTI ? { x: x - 340, y: 880, z: lerp(0.78, 0.83, i.taglio.u) } : { x: x - 300, y: lerp(1120, 850, su), z: lerp(1.5, 0.94, su) }, i.mondo);
    }
    return respiro(
      perTaglio(i, [
        { da: [1770, 800, 1.18], a: [1760, 805, 1.26], morbida: true },
        { da: [1900, 900, 0.84], a: [1600, 890, 0.88], morbida: true },
      ]),
      i.mondo,
    );
  },
  luce: luceDi("s15b"),
  attori: (i) => (i.taglio.n < DAVANTI ? insieme(i) : inFila(i)),
  ombre(i) {
    if (i.taglio.n >= DAVANTI) {
      const x = FILA + fila(i, i.q).dx;
      return [...ombraSotto(x, RIVA, YAW), ...ombraZara(x - LEI_AVANTI, RIVA)];
    }
    const C = corsa(i, i.q);
    return [...ombraSotto(FINE_PASSI, RIVA, YAW), ...(i.q < via(i) - 0.05 ? [] : ombraZara(C.x, C.y))];
  },
  cose(i): Cosa[] {
    if (i.taglio.n < DAVANTI) return canneAttorno(FINE_PASSI - 630);
    // in piedi, tutte: passano in mezzo. Poi una, forse due
    const su = { da: 2100, a: 4300 };
    const canne: Cosa[] = [
      { tipo: "canne", piano: "dietro", dati: { ...su, y: RIVA - 40, quante: 62, seme: 33, alte: 480 } },
      { tipo: "canne", dati: { ...su, y: RIVA + 96, quante: i.taglio.n === GIUNCO ? 14 : 24, seme: 35, alte: 250 } },
    ];
    if (i.taglio.n === GIUNCO) {
      const x = FILA + fila(i, rotto(i)).dx - 330;
      const uno = rampa(i.q, rotto(i), rotto(i) + 0.45);
      const due = rampa(i.q, quando(i.battute[4], "forse"), quando(i.battute[4], "forse") + 0.6);
      canne.push(
        { tipo: "canne", dati: { da: x, a: x + 20, y: RIVA + 30, quante: 1, seme: 8, alte: 560, fronte: x + 200 - 420 * uno, verso: -1 } },
        { tipo: "canne", dati: { da: x - 90, a: x - 70, y: RIVA + 34, quante: 1, seme: 9, alte: 520, fronte: x + 110 - 420 * due, verso: -1 } },
      );
    }
    return canne;
  },
}, [
  { chi: "rocco", gesto: "imbarazzo", su: "offese", forza: 0.6 },
  { chi: "rocco", gesto: "capisce", su: "passi tu", dopo: 0.5, forza: 0.6 },
  { chi: "zara", gesto: "tenerezza", su: "forse due", dopo: 0.3 },
]));
