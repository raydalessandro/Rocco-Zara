// s24 · Non chiedete (p.15): il mulo entra dal buio, posa, si volta, torna a prenderne ancora. La camera sta con le pietre,
// non lo insegue.
import { passoDi } from "../../../cel/cast/montanaro/posa";
import { FALCATA_MULO } from "../../../cel/cast/mulo/index";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { NOTTE, da, dice, sta, tra, va } from "./comune";
import { LUCE_TORCE } from "../../../cel/luoghi/forterocca/comune/fuochi";

const MUCCHIO = { x: 1330, y: 1330 } as const;
/** Si ferma quando la voce ha detto «Non suonava più vuoto»; lì posa. */
const arriva = (i: Istante) => dice(i, "Non suonava");
const posate = (i: Istante) => 2 + 3 * rampa(i.t, arriva(i) + 0.7, arriva(i) + 2.4);

function attori(i: Istante): Attore[] {
  const a = arriva(i);
  const m = va(i.t, a - 5.6, 6.2, 1180);
  const via = dice(i, "Nessuno chiese") - 0.5;
  const giro = liscio(rampa(i.t, via, via + 0.9));
  const r = va(i.t, via + 0.7, 5, 900);
  const china = rampa(i.t, a + 0.4, a + 1) * (1 - rampa(i.t, a + 2.2, a + 2.9));
  const parla = da(i, "Non chiedete", -0.35, 0.5) * (1 - giro);
  return [
    // chi c'era alle corde lo guarda, e non dice niente
    sta(i, "capocava", 1, 560, 1300, { yaw: 0.8, testaYaw: 0.9, testaPitch: -0.12, gx: 0.4, sorpresa: 0.3 * (1 - giro), sorriso: 0.1 * giro }),
    sta(i, "riccio", 2, 780, 1350, { capo: 1, yaw: 0.8, testaYaw: 0.9, testaPitch: -0.28, gx: 0.4, gy: -0.3 }),
    sta(i, "mulo", 11, 2900 - m.d + r.d, 1310, {
      yaw: tra(-1.25, 1.25, giro), testaYaw: tra(tra(-1.2, -0.45, parla), 1.2, giro), testaPitch: 0.08 + 0.28 * china, basto: i.t > a + 1.6 ? 1 : 2, seme: 0,
      passo: passoDi(m.d + r.d, FALCATA_MULO), ampiezza: Math.max(m.vivo, r.vivo, 0.8 * Math.sin(Math.PI * giro)), gx: tra(-0.3, 0.2, parla), sorriso: -0.1, triste: 0.2,
    }, { bocca: "mulo" }),
  ];
}
const cose = (i: Istante): Cosa[] => [{ tipo: "mucchio", piano: "davanti", dati: { ...MUCCHIO, quante: posate(i) } }];

export const regia: Regia = recita(
  {
    ...NOTTE,
    // la notte che va verso il chiaro
    luce: () => mescolaLuce(LUCE_TORCE, LUCI.albaFredda, 0.3),
    luogo: "argine",
    mondoDa: 470,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra([1420, 1010, 0.82], [1440, 1020, 0.88], i.t / i.durata, true), i.mondo),
    meteo: () => ({ vento: 0.2, nebbia: 0.35, piena: 0.5 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "capocava", gesto: "capisce", su: "Non chiedete", dopo: 0.8 }, { chi: "riccio", gesto: "tenerezza", su: "Nessuno chiese", dopo: 0.3 }] },
);
