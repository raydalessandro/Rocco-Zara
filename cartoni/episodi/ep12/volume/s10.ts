// s10 sul set · Due (p.10): l'urto visto dal basso, a camera ferma. Un movimento solo: un carrello raso alla neve,
// accanto alla zampa che scivola indietro; si ferma quando la zampa si pianta. Poi Zara sul bordo, in piedi.
import { set as diZara } from "../../../cel/cast/zara/set";
import { incassa } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { rampa } from "../../../cel/motore/numeri";
import { campo, carrello, soggetto } from "../../../cel/set/mosse";
import type { Obiettivo } from "../../../cel/set/camera";
import { ASPETTA, bianco, carica, lui, rocco, sole, zara } from "../cel/duello";
import { tempi } from "../../ep11/cel/tempi";
import { MASTINO, ROCCO, URTO, VERSO_LUI, VERSO_ROCCO, ZARA, fra, nelMondo, sulSet } from "./comune";

const T = tempi("ep12", "s10");
const COLPO = T.quando("La seconda dice") - 2.4;
const PARTE = Math.min(T.fine("Due") + 0.1, COLPO - 1.7);
const PASSO = T.quando("Rocco arretrò") - 0.5;
const LEI = T.fine("lì si piantò") + 0.5;
const R = ROCCO[0] - 40;
/** I musi si toccano appena: il corno non arriva mai sul viso del cane. */
const FERMO = URTO + 420;
/** La zampa va indietro più piano che nella versione a strati: la camera le va accanto. */
const [VA, LENTA] = [PASSO + 0.15, 0.6];
const PIANTATA = VA + 0.64 / LENTA;

function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 2) return [zara(i, ...ZARA, { yaw: 1.35, inPiedi: 1, ampiezza: 0, testaYaw: 1.4, testaPitch: -0.1, orecchie: [0.1, 0.1], sorriso: -0.3, coda: 0.5, pup: 0.6 })];
  const c = carica(t, { da: PARTE, urto: COLPO, x0: MASTINO[0] + 950, x1: URTO });
  const a = incassa(t, { da: COLPO, yaw: 1.2 });
  const b = incassa(VA + (t - VA) * LENTA, { da: VA, forza: 0.35, passo: true, yaw: 1.2 });
  const spinge = 1 - rampa(t, LEI - 1.5, LEI);
  // il cane cambia posto sotto il bianco: lo scontro non si vede
  const cane = t < COLPO + 0.35 ? { x: c.x, posa: { ...c.posa, testaPitch: 0.16, rabbia: 0.7 } } : { x: FERMO + b.dx, posa: { carica: 0.75 * spinge, testaPitch: 0.12, rabbia: 0.4 * spinge } };
  return [
    lui(i, cane.x, 0, { ...cane.posa, yaw: VERSO_ROCCO, testaYaw: VERSO_ROCCO }),
    rocco(i, R + a.dx + b.dx, 0, {
      ...ASPETTA, ...a.posa, yaw: VERSO_LUI, testaYaw: (ASPETTA.testaYaw ?? 0) + 0.3, arretra: b.posa.arretra, arretraAlta: b.posa.arretraAlta,
      spinta: 0.45 * spinge + (a.posa.spinta ?? 0), testaPitch: 0.3 + (a.posa.testaPitch ?? 0) + 0.5 * (b.posa.testaPitch ?? 0),
      chiuso: Math.max(0.35 * rampa(t, COLPO, COLPO + 0.1), rampa(t, COLPO - 0.2, COLPO - 0.05) * (1 - rampa(t, COLPO + 1.6, COLPO + 2.2))), resp: 1.6 * Math.sin(t * 2.8),
    }),
  ];
}
const LEI_SOLA = soggetto(diZara, ZARA, { corpo: 1.35 });
const MOSSE = [
  // basso, dalla parte di Rocco: chi arriva è grande
  fra(R, FERMO).campo("paura", { tra: 0.34, testa: 0.4, sopra: -230, alto: 0.4, lente: 1700, stringe: 1, fuori: -16, posto: 0.56 }),
  carrello(campo("paura", [{ x: R - 180, z: 0, su: 95, testa: 300, yaw: VERSO_LUI }], { testa: 0.62, posto: 0.5, alto: 0.66, sopra: 45, stringe: 1, fuori: 82 }), -150),
  campo("quiete", [LEI_SOLA], { testa: 0.27, posto: 0.36, alto: 0.44, stringe: 1, fuori: 52, sopra: -40 }),
];
/** Il colpo si sente nel quadro, per meno di un secondo. */
const trema = (o: Obiettivo, t: number): Obiettivo => {
  const s = t - COLPO;
  if (s <= 0 || s >= 0.7) return o;
  return { ...o, guarda: o.guarda + (Math.sin(s * 70) * Math.exp(-6 * s) * 16 * o.lontana) / o.lente };
};
export const regia: Regia = sulSet("s10", {
  mondoDa: 1006,
  tagli: [{ fino: PASSO }, { fino: LEI }, { fino: 99 }],
  obiettivo: (i) => trema(MOSSE[i.taglio.n].a(i.taglio.n === 1 ? rampa(i.t, PASSO, PIANTATA) : 0), i.t),
  sfoca: (i) => [1, 2, 1.5][i.taglio.n],
  luce: (i) => sole("s10", i, 2.3),
  lunga: 2,
  meteo: () => ({ vento: 0.1 }),
  velo: (i) => bianco(i.t, COLPO, 0.6, 1.5),
  attori,
  cose: (i, o) => (i.taglio.n === 2 ? [] : [
    nelMondo(o, "sbuffo", [URTO - 290, 0, 60], { u: i.t - COLPO, grande: 1.8, verso: 0 }),
    nelMondo(o, "sbuffo", [R - 330, 0, 60], { u: i.t - PIANTATA + 0.3, grande: 0.45, verso: -1 }),
  ]),
});
