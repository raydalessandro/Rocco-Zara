// s07 · La corda di Toraki (p.4): nodi fitti fino a metà, poi il liscio. E la voce di lui.
import type { PosaZara } from "../../../cel/cast/zara/posa";
import { NODI, puntoCorda } from "../../../cel/inserti/corda";
import type { Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { clamp, lerp, liscio, rampa } from "../../../cel/motore/numeri";
import { dopoAttesa } from "../attese";
import { quando } from "./incontro";
import { ombra, vita, zara } from "./zara_sola";
import { luceDi, rigira } from "./rigiro";

const LEI = { x: 1300, y: 1206 } as const;
const C = { x: 1500, y: 860 } as const;
const CORDA = { x: C.x, y: C.y + 175 } as const;
/** Il fruscio: 4,7 s nel copione, nella pausa prima di «Nodi fitti»: la pausa finisce 1,25 s dopo. */
const fruscio = (i: Istante) => i.battute[1].da - 1.25;

/** La zampa legge: si posa su un nodo, preme, si alza appena, passa al prossimo; poi trova il liscio. */
function legge(i: Istante, t: number): { u: number; alza: number; preme: number; nodo: number } {
  const [, , ogni, liscia] = i.battute;
  const da = ogni.da - 0.1;
  const fine = quando(liscia, "arrivò");
  const passo = (fine - da) / NODI.length;
  const n = clamp(Math.floor((t - da) / passo), 0, NODI.length - 1);
  if (t < fine) {
    const v = clamp((t - da) / passo - n);
    const k = liscio(clamp(v / 0.42));
    return { u: lerp(NODI[Math.max(0, n - 1)], NODI[n], k), alza: n ? Math.sin(k * Math.PI) * 0.18 : 1 - k, preme: rampa(v, 0.42, 0.62) * (1 - rampa(v, 0.86, 1)), nodo: n };
  }
  // sul liscio va piano, e sempre più piano: non c'è niente da leggere
  const s = 1 - (1 - clamp((t - fine) / (i.taglio.a - fine + 0.4))) ** 2;
  return { u: lerp(NODI[NODI.length - 1], 0.8, s), alza: 0.03, preme: lerp(0.5, 0.2, s), nodo: -1 };
}

function lei(i: Istante): PosaZara {
  const { t } = i;
  const [involto, , , , , disse] = i.battute;
  if (i.taglio.n === 0) {
    // la testa va al fianco: l'involto è lì, legato stretto
    const g = rampa(t, involto.da - 0.35, involto.da + 0.45);
    const E = vita(i, [0.7]);
    return { ...E, yaw: 0.72, testaYaw: lerp(0.6, -0.95, g), testaPitch: 0.46 * g, gx: lerp(0.3, -0.5, g), gy: 0.9 * g, collo: -0.2 * g, sorriso: 0.12, pup: 0.52, testaRoll: E.testaRoll! - 0.05 * g };
  }
  // «Ora tocca a te»: alza il muso, come se lui fosse lì; poi non c'è, e gli occhi tornano giù
  const E = vita(i, [disse.da + 0.35]);
  const voce = i.battute[4];
  const su = rampa(t, voce.da - 0.15, voce.da + 0.45);
  const giu = rampa(t, disse.a - 0.2, disse.a + 0.8);
  return {
    ...E,
    yaw: 0.7,
    testaYaw: 0.5 + 0.12 * su,
    testaPitch: lerp(0.24, -0.12, su) + 0.38 * giu,
    gx: 0.2 + 0.25 * su - 0.1 * giu,
    gy: lerp(0.55, -0.35, su) + 1.05 * giu,
    orecchie: [lerp(0.3, 0, su) + 0.35 * giu, lerp(0.3, 0, su) + 0.4 * giu],
    pup: lerp(0.5, 0.62, su),
    sorriso: 0.12 * su - 0.22 * giu,
    collo: -0.05 + 0.2 * su - 0.3 * giu,
  };
}

function cose(i: Istante): Cosa[] {
  const n = i.taglio.n;
  if (n === 0 || n === 4) return [];
  const t = i.q;
  const K = fruscio(i);
  const srotolata = lerp(0.12, 1, 1 - (1 - clamp((t - K) / 2.3)) ** 3);
  const z = legge(i, t);
  const p = puntoCorda(z.u);
  const out: Cosa[] = [
    { tipo: "pietra", piano: "dietro", dati: { ...C, liscia: true } },
    { tipo: "corda", dati: { ...CORDA, srotolata, premuto: z.nodo, forza: z.preme } },
  ];
  if (n > 1) {
    const entra = 1 - rampa(t, i.taglio.da - 0.1, i.battute[2].da + 0.15);
    out.push({ tipo: "zampa", dati: { x: CORDA.x + p[0] - 8, y: CORDA.y + p[1] + 34 + (n === 2 ? entra * 420 : 0), angolo: 0.34, alza: z.alza, preme: z.preme, scala: 0.92 } });
  }
  return out;
}

export const regia: Regia = rigira(dopoAttesa("s07", {
  luogo: "soglia_conca",
  cielo: 6,
  tagli: [
    { fino: 4.8, fuoco: "figure", primoPiano: false },
    { fino: 8.95, fuoco: "figure", primoPiano: false },
    { fino: 15.25, fuoco: "figure", primoPiano: false },
    { fino: 19.35, fuoco: "figure", primoPiano: false },
    { fino: 99, fuoco: "figure", primoPiano: false },
  ],
  camera(i) {
    const { n, u } = i.taglio;
    if (n === 0) return respiro(camTra([1300, 985, 1.4], [1265, 1000, 1.62], u, true), i.mondo);
    if (n === 1) return respiro(camTra([CORDA.x - 330, CORDA.y - 60, 1.3], [CORDA.x - 60, CORDA.y - 40, 1.04], u, true), i.mondo);
    if (n === 2) return respiro(camTra([CORDA.x - 640, CORDA.y - 20, 1.75], [CORDA.x - 190, CORDA.y - 25, 1.75], u, true), i.mondo);
    // la zampa si ferma, la camera va avanti da sola lungo il liscio
    if (n === 3) return respiro(camTra([CORDA.x - 60, CORDA.y - 30, 1.4], [CORDA.x + 420, CORDA.y - 35, 1.25], u, true), i.mondo);
    return respiro(camTra([1330, 880, 1.7], [1330, 868, 1.95], u, true), i.mondo);
  },
  luce: (i) => ({ ...luceDi("s07")(i), raggi: 0.4 }),
  meteo: () => ({ vento: 0.2 }),
  attori: (i) => (i.taglio.n === 0 || i.taglio.n === 4 ? [zara(LEI.x, LEI.y, lei(i))] : []),
  ombre: (i) => (i.taglio.n === 0 || i.taglio.n === 4 ? ombra(LEI.x, LEI.y) : []),
  cose,
}), [
  { chi: "zara", gesto: "tenerezza", su: "la corda di Toraki" },
  { chi: "zara", gesto: "malinconia", su: "tocca a te", dopo: 1 },
]);
