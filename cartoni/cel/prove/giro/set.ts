// cartoni/cel/prove/giro/set.ts — la prova del set: Rocco, Zara e la camera si muovono ognuno per conto suo.
//
//   npm run cartone:cel -- --prova cartoni/cel/prove/giro/set.ts [--foglio 16]
//
// Rocco arriva camminando in curva; Zara si alza, gli va incontro di lato e salta su un masso; la camera scende,
// accompagna, sta dietro la spalla, poi gira piano e sale. Le parole e le voci sono di ep01 (s17 e s24).

import battute from "../../../episodi/ep01/voce/battute.json";
import type { PosaRocco } from "../../cast/rocco/posa";
import type { PosaZara } from "../../cast/zara/posa";
import { posaSalto } from "../../cast/zara/salto";
import type { Istante, Prova, Regia } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { clamp, lerp, liscio, rampa } from "../../motore/numeri";
import { type Voce, boccaDi } from "../../motore/ripresa";
import { salta } from "../../motore/salto";
import { recita } from "../../recitazione";
import { angolo, verso } from "../../set/camera";
import { ANDATURE, fase, piante, strada } from "../../set/cammino";
import { type Montata, campo, carrello, difettiMosse, giroLento, gru, linea, passaA, segui, soggetto } from "../../set/mosse";
import { type AttoreSet, type Masso, SCALA, proietta } from "../../set/proietta";
import { tra } from "../pose";
import tempi from "./set.json";

const G = Math.PI / 180;
type Clip = Record<string, { chi: string; testo: string; durata: number; file: string; bocca: string }>;
const VOCI: Voce[] = tempi.voci.map(({ clip, da }) => {
  const c = (battute.clip as Clip)[clip];
  return { chi: c.chi, testo: c.testo, durata: c.durata, da, clip: c as unknown as Voce["clip"] };
});
const [VIENI, POSTO, ANCHIO] = VOCI;
const T = tempi.tagli;

// ---------------------------------------------------------------- il posto --
const MASSO: Masso = { x: 520, z: -70, r: 215, h: 150, seme: 6 };

/** Rocco: una curva larga, dal fondo fino accanto al masso. Si ferma con tutte le zampe a terra. */
const VIA_R = strada([[-1500, -1050], [-1180, -480], [-900, -90], [-500, 20]]);
const PASSO_R = ANDATURE.rocco.falcata * SCALA.rocco;
const FINE_R = (Math.floor(VIA_R.lunga / (PASSO_R / 4)) / 4 + 0.012) * PASSO_R;
const ARRIVA_R = 13.4;
const stradaR = (t: number) => {
  // va sempre uguale, e rallenta negli ultimi due passi
  const v = FINE_R / (ARRIVA_R - 1);
  const u = ARRIVA_R - t;
  return FINE_R - (u <= 0 ? 0 : u < 2 ? (v * u * u) / 4 : v * (u - 1));
};
/** Zara: si alza, va di lato, salta. */
const VIA_Z = strada([[1170, 600], [1020, 420], [890, 270], [802, 160]]);
const [VA, SI_FERMA] = [9.75, 12.3];
const stradaZ = (t: number) => VIA_Z.lunga * lerp(rampa(t, VA, SI_FERMA), clamp((t - VA) / (SI_FERMA - VA)), 0.55);
const SU: [number, number] = [560, -40];
const LANCIO = VIA_Z.a(VIA_Z.lunga);
const VERSO_MASSO = verso([LANCIO.x, LANCIO.z], SU);
const LONTANO = Math.hypot(SU[0] - LANCIO.x, SU[1] - LANCIO.z);
const SALTO = { stacco: SI_FERMA + 0.38, da: { x: 0, y: 0 }, a: { x: LONTANO, y: -MASSO.h }, alto: 56, carica: 0.42 };
const ORA_R = VIA_R.a(FINE_R);
const A_LUI = verso(SU, [ORA_R.x, ORA_R.z]);
const LAGO = -78 * G;

function rocco({ t, bocca }: Istante): AttoreSet {
  const s = stradaR(t);
  const { x, z, yaw } = VIA_R.a(s);
  const lei = zaraDove(t);
  const guarda = rampa(t, 2.6, 4);
  const lago = rampa(t, T[3] + 2.2, T[3] + 4);
  const a = yaw + clamp(angolo(verso([x, z], [lei.x, lei.z]) - yaw), -1.1, 1.1);
  const contento = rampa(t, ANCHIO.da + 0.4, ANCHIO.da + 1.1);
  const posa: PosaRocco = {
    yaw,
    testaYaw: lerp(lerp(yaw, a, 0.85 * guarda), yaw - 38 * G, lago),
    testaPitch: lerp(0.16, lerp(0.05, -0.08, rampa(t, 12.6, 13.6)), guarda) - 0.02 * lago,
    passo: fase(ANDATURE.rocco, s, SCALA.rocco) || 1e-3,
    piante: piante(ANDATURE.rocco, VIA_R, s, SCALA.rocco),
    bocca: bocca("rocco"),
    sorriso: 0.22 + 0.4 * contento,
    pup: 0.54,
    orecchie: [0.08, 0.08],
    resp: Math.sin(t * 1.9),
  };
  return { chi: "rocco", x, y: z, posa };
}

function zaraDove(t: number): { x: number; z: number; quota: number; yaw: number } {
  const q = VIA_Z.a(stradaZ(t));
  const S = salta(t, SALTO);
  if (S.x > 0 || t > SI_FERMA) {
    const u = S.x / LONTANO;
    return { x: lerp(LANCIO.x, SU[0], u), z: lerp(LANCIO.z, SU[1], u), quota: -S.y, yaw: LANCIO.yaw + angolo(VERSO_MASSO - LANCIO.yaw) * rampa(t, SI_FERMA - 0.3, SALTO.stacco) };
  }
  return { ...q, quota: 0 };
}
function zara({ t, bocca }: Istante): AttoreSet {
  const { x, z, quota, yaw: via } = zaraDove(t);
  const S = salta(t, SALTO);
  const lui = VIA_R.a(stradaR(t));
  // seduta verso di lui; si alza voltandosi dove andrà; atterra, e si risiede voltandosi di nuovo
  const alza = rampa(t, 8.85, 9.7);
  const siede = rampa(t, S.toccato > -9 ? SALTO.stacco + 1.25 : 99, SALTO.stacco + 2.35);
  const seduta0 = -72 * G;
  const seduta1 = A_LUI + 26 * G;
  const corpo = lerp(lerp(seduta0, via, alza), via + angolo(seduta1 - via), siede);
  const versoLui = verso([x, z], [lui.x, lui.z]);
  const lago = rampa(t, T[3] + 1.6, T[3] + 3.2);
  const guarda = lerp(1 - rampa(t, 9.5, 10.1), 1, siede);
  const testaYaw = lerp(corpo + clamp(angolo(versoLui - corpo), -1.15, 1.15) * 0.92 * guarda, LAGO, lago);
  const va = rampa(t, VA, VA + 0.35) * (1 - rampa(t, SI_FERMA - 0.3, SI_FERMA + 0.05));
  const fiera = rampa(t, POSTO.da - 0.5, POSTO.da) * (1 - rampa(t, POSTO.da + 1.6, POSTO.da + 2.6));
  const viso: PosaZara = {
    testaYaw,
    testaPitch: -0.12 * guarda * (1 - lago),
    bocca: bocca("zara"),
    sorriso: 0.3 + 0.3 * rampa(t, VIENI.da, VIENI.da + 0.6) + 0.2 * rampa(t, ANCHIO.da + 0.9, ANCHIO.da + 1.6),
    pup: 0.46,
    orecchie: [0, 0],
    resp: Math.sin(t * 2.3 + 1),
  };
  const s = stradaZ(t);
  const P = piante(ANDATURE.zara, VIA_Z, s, SCALA.zara);
  const cammina: PosaZara = {
    ...viso,
    yaw: corpo,
    inPiedi: alza * (1 - siede),
    ampiezza: va,
    passo: fase(ANDATURE.zara, s, SCALA.zara) + 1e-3,
    piante: Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.map((q) => q * va) as [number, number, number]])),
    collo: 0.15 + 0.35 * fiera,
    coda: 0.5 * alza * (1 - siede),
  };
  if (t < SI_FERMA - 0.1 || siede >= 1) return { chi: "zara", x, y: z, quota, posa: cammina };
  const inSalto = { ...posaSalto(S, corpo), bocca: viso.bocca, testaYaw, sorriso: viso.sorriso, resp: viso.resp, pup: viso.pup } satisfies PosaZara;
  const { piante: _via, ...ferma } = cammina;
  const nel = rampa(t, SI_FERMA - 0.1, SI_FERMA + 0.2) * (1 - rampa(S.toccato, 0.45, 0.95));
  return { chi: "zara", x, y: z, quota, posa: { ...tra<PosaZara>({ ...ferma, passo: inSalto.passo }, inSalto, nel), yaw: corpo, testaYaw } };
}

const mondo = recita({
  luogo: "giro_prova",
  tagli: [...T.map((fino) => ({ fino, primoPiano: false })), { fino: 99, primoPiano: false }],
  camera: () => ({ x: 960, y: 540, z: 1 }),
  luce: () => LUCI.giorno,
  attori: (i) => [rocco(i), zara(i)],
} satisfies Regia);

// --------------------------------------------------------------- la camera --
const D = [0, ...T, tempi.durata];
const a = (n: number, u: number) => lerp(D[n], D[n + 1], u);
const inVia = (t: number) => {
  const q = VIA_R.a(stradaR(t));
  return soggetto("rocco", [q.x, q.z], { corpo: q.yaw });
};
const LEI0 = soggetto("zara", [1170, 600], { corpo: -72 * G });
const Z = soggetto("zara", SU, { quota: MASSO.h, corpo: A_LUI });
const R = soggetto("rocco", [ORA_R.x, ORA_R.z], { corpo: ORA_R.yaw });
const L = linea(R, Z);
const partenza = VIA_Z.a(0);

export const MOSSE: Montata[] = [
  // dall'alto, lui solo nel prato; scendendo si scopre che lei lo aspetta
  passaA(campo("solitudine", [inVia(0)], { fuori: 14, sopra: 480, testa: 0.15, lente: 1900 }), linea(inVia(D[1]), LEI0).campo("diffidenza", { sopra: 60, tra: 0.5, fuori: 8, lente: 1900 })),
  // accanto a lei che va
  segui(campo("intesa", [{ ...Z, x: partenza.x, z: partenza.z, su: 400, yaw: partenza.yaw }], { lato: -1, fuori: 112, testa: 0.2, posto: 0.56, alto: 0.44, stringe: 1.05 }), (u) => {
    const q = zaraDove(a(1, u));
    return [q.x - partenza.x, q.z - partenza.z];
  }),
  // dalla spalla di lui
  carrello(L.spalla("tenerezza", 1, { testa: 0.26, fuori: 40, posto: 0.68 }), -90),
  // e lui in faccia
  L.controcampo("intesa", 0, { testa: 0.42, fuori: 38 }),
  // il giro lento, e la camera che sale
  gru(giroLento(L.campo("quiete", { tra: 0.32, testa: 0.24, sopra: 40, alto: 0.54, fuori: 0 }), 104), 560),
].map((mossa, n) => ({ mossa, dura: D[n + 1] - D[n] }));
export const difetti = (): string[] => difettiMosse(MOSSE.slice(2), L.due);

const girata = proietta({
  ...mondo,
  attori: (i) => mondo.attori(i) as AttoreSet[],
  obiettivo: (i) => MOSSE[i.taglio.n].mossa.a(i.taglio.u),
  massi: [MASSO],
  luce: () => LUCI.giorno,
  sole: { giro: -140 * G, lunga: 0.85, forza: 0.5 },
  sfoca: (i) => [1, 2.4, 5, 5, 1.4][i.taglio.n],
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
