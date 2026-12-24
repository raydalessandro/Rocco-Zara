// s21 · Senza conto sopra (p.16): il corno incide, piano, accanto ai tagli. La carovana passa. Resta il cerchietto.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { SEGNO, TAGLI } from "../../../cel/luoghi/guado_piccolo";
import { FALCATA_MERCANTE } from "../../../cel/cast/mercante";
import { FALCATA_MULO } from "../../../cel/cast/mulo";
import { incide } from "../../../cel/cast/rocco/moto";
import { clamp } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { EP09 } from "../copione";
import { alPasso, bestia, gestoCheIncide, gira, marcia, rocco, sempre, tempi, zara, zoccoli } from "./comune";

const T = tempi(EP09, "s21");
/** La stessa mano di quando era piccolo: lo stesso segno, lo stesso raggio. */
const INCIDE = { da: 1.4, durata: T.a(0) - 1.6, alto: 0, raggio: SEGNO.R, yaw: -0.6 };
const S = incide(99, INCIDE).segno;
const QUI = { x: SEGNO.x - S.reduce((a, p) => a + p.x, 0) / S.length, y: SEGNO.y - S.reduce((a, p) => a + p.y, 0) / S.length };
const gesto = gestoCheIncide(INCIDE);
const PASSANO = T.a(0) + 1.1;
const RESTA = PASSANO + 3.1;
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (t < PASSANO && i.taglio.n < 2) return [rocco(i, QUI.x, QUI.y, { ...gesto(t), pena: 0.15, sorriso: 0.2 })];
  if (i.taglio.n > 2) return [];
  const u = t - PASSANO;
  const z = sempre(u, 150);
  const m = marcia(u, 8, 2470, 1370);
  return [
    bestia(i, "mercante", 4900 + 150 * u, 1330, { ...zoccoli(z, 1.2, FALCATA_MERCANTE), carico: 1 }),
    bestia(i, "mulo", 3330 + 150 * u, 1310, { ...zoccoli(z, 1.2, FALCATA_MULO), seme: 1, basto: 1 }),
    rocco(i, m.x, m.y, { ...m.posa, sorriso: 0.25 }, { scala: m.scala }),
    zara(i, 1820 + 150 * u, 1420, { ...alPasso(z, 1.2), testaPitch: -0.08, sorriso: 0.2 }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "guado_piccolo",
  mondoDa: 570,
  tagli: [{ fino: T.su(0, "Rocco incise") + 0.2 }, { fino: PASSANO, primoPiano: false }, { fino: RESTA, sfuma: 1 }, { fino: 99, sfuma: 1.4, primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [2200, 930, 0.66], a: [2180, 960, 0.72], morbida: true },
    { da: [2080, 1300, 1.7], a: [2080, 1330, 1.95], morbida: true },
    { da: [2750, 910, 0.63], a: [2800, 910, 0.63], morbida: true },
    { da: [(TAGLI.x + SEGNO.x) / 2 + 20, 1290, 1.5], a: [SEGNO.x, 1315, 1.95], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.15, luccichii: 0.4 }),
  attori,
  cose: (i) => [{ tipo: "cerchietto", piano: "dietro", dati: { ...SEGNO, fatto: clamp((i.t - INCIDE.da - 1) / INCIDE.durata) } }],
}));
