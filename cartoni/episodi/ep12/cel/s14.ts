// s14 · E non l'hai usato (p.14): il corno in primo piano, al centro, intero, nella luce più bella del film. Si resta sulla pausa.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm } from "../../../film/colori";
import { Y, lui, rocco, sole, vaETorna } from "./duello";
import { POSTI } from "./s13";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s14");
const DICE = T.quando("E non l'hai") - 0.2;

function attori(i: Istante): Attore[] {
  const { t } = i;
  // annusa, da intenditore; poi si scosta di poco, e lo dice
  const vicino = vaETorna(t, -1, -0.2, DICE - 0.6, DICE + 0.4);
  const sniff = 0.02 * Math.sin(t * 9) * vicino * (t < T.quando("Storto") - 0.1 ? 1 : 0);
  const quieto = rampa(t, T.fine("non l'hai usato") + 0.6, T.fine("non l'hai usato") + 1.8);
  return [
    lui(i, POSTI.mastino + 165 - 70 * vicino, Y, { yaw: -1.05, testaYaw: -1.05, testaPitch: 0.04 + sniff, gx: -0.2, gy: -0.15, resp: 1.1 * Math.sin(t * 2.1) }),
    // nessuna vergogna: la testa dritta, il corno intero
    rocco(i, POSTI.rocco, Y, { yaw: 0.95, testaYaw: 0.78, testaPitch: lerp(0.02, -0.04, quieto), gx: 0.55, gy: lerp(0.1, 0, quieto), pena: 0.25 * (1 - quieto), sorriso: lerp(0, 0.35, quieto), orecchie: [0.05, 0.05], resp: 0.9 * Math.sin(t * 1.8) }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "valico",
    fondale: fondaleFilm("ep12", "s14"),
    cielo: 4,
    mondoDa: 1084,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(camTra([POSTI.rocco + 470, 800, 1.95], [POSTI.rocco + 465, 796, 2.1], i.taglio.u, true), i.mondo),
    luce: (i) => sole("s14", i, 2.4),
    meteo: () => ({ vento: 0.04, piena: 1 }),
    attori,
  },
  { gesti: [{ chi: "rocco", gesto: "sollievo", su: "non l'hai usato", dopo: 1.6, forza: 0.6 }] },
);
