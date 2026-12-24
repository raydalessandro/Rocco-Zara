// s08 · Il cerchietto storto (p.6): il suo segno nel bordo di pietra; e, nello stesso punto, il corno piccolissimo che lo incise.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI } from "../../../cel/motore/luci";
import { rampa } from "../../../cel/motore/numeri";
import { SEGNO } from "../../../cel/luoghi/abbeveratoio";
import { DA_PICCOLO, cammina, incide } from "../../../cel/cast/rocco/moto";
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { EP09 } from "../copione";
import { alPasso, gestoCheIncide, gira, rocco, tempi, va, zara } from "./comune";

const T = tempi(EP09, "s08");
const RICORDO = T.su(1, "inciso col") - 0.4;
const Y = 1470;
/** Il corno piccolo sta sul segno: da qui il posto di lui. */
const INCIDE = { da: RICORDO - 1.6, durata: 5.4, alto: 140, raggio: SEGNO.R, yaw: -1.1, su: DA_PICCOLO };
const S = incide(99, INCIDE).segno;
const gesto = gestoCheIncide(INCIDE);
const MEDIA = { x: S.reduce((a, p) => a + p.x, 0) / S.length, y: S.reduce((a, p) => a + p.y, 0) / S.length };

function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 1) return [];
  if (i.taglio.n === 2) return [rocco(i, SEGNO.x - MEDIA.x, SEGNO.y - MEDIA.y, { ...gesto(t), sorriso: 0.4, orecchie: [0.1, 0.1] })];
  const P = { da: -1, durata: T.a(0) - 1, passi: 14, yaw: 1.25 };
  const [m, fine] = [cammina(t, P), cammina(99, P)];
  const vede = rampa(t, T.su(0, "abbeveratoio"), T.su(0, "abbeveratoio") + 0.9);
  const z = va(t, -0.8, P.durata, 1000);
  return [
    rocco(i, 1500 + (m.dx - fine.dx) / fine.scala, Y + (m.dy - fine.dy) / fine.scala, { ...m.posa, testaYaw: 1.1 - 0.1 * vede, testaPitch: 0.14 + 0.1 * vede + (m.posa.testaPitch ?? 0), gx: 0.5 * vede, gy: 0.35 * vede, pena: 0.25 * vede, sorriso: 0.1 + 0.15 * vede }, { scala: m.scala / fine.scala }),
    zara(i, 60 + z.d, Y + 30, { ...(z.vivo > 0 ? alPasso(z, 1.2) : { inPiedi: 1, yaw: 1.2, ampiezza: 0, testaYaw: 1 }), testaPitch: -0.12 * vede, gy: -0.3 * vede, orecchie: [0.15, 0.15] }),
  ];
}
export const regia: Regia = popola(gira(T, {
  luogo: "abbeveratoio",
  mondoDa: 220,
  cielo: 3,
  tagli: [{ fino: T.a(0) + 0.15 }, { fino: RICORDO, primoPiano: false }, { fino: 99, sfuma: 1.6, primoPiano: false, fondale: "tardoPomeriggio" }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [1500, 930, 0.64], a: [1900, 950, 0.7], morbida: true },
    { da: [SEGNO.x, SEGNO.y - 60, 1.7], a: [SEGNO.x, SEGNO.y - 40, 2.1], morbida: true },
    { da: [SEGNO.x + 60, SEGNO.y - 60, 2.1], a: [SEGNO.x + 50, SEGNO.y - 90, 1.95], morbida: true },
  ]), i.mondo),
  luce: (i) => (i.taglio.n === 2 ? LUCI.tardoPomeriggio : luceFilm("ep09", "s08")),
  velo: (i) => (i.taglio.n === 2 ? { colore: "#fff0cc", forza: 0.14 } : null),
  attori,
}), { quanto: 0.6 });
