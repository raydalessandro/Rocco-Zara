// s13 · Parla piano (p.10): le zampe grandi nell'acqua chiara; e Zara che glielo dice, guardando in su.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { quadro, taglio } from "../../../cel/inquadrature";
import { testaDi } from "../../../cel/inquadrature/teste";
import { TAU, lerp, rampa } from "../../../cel/motore/numeri";
import { luogo } from "../../../cel/luoghi/gran_guado";
import { cammina } from "../../../cel/cast/rocco/moto";
import { EP09 } from "../copione";
import { alPasso, gira, rocco, tempi, va, zara } from "./comune";

const T = tempi(EP09, "s13");
/** Dove si fermano, in mezzo al guado: lei gli è andata davanti e si volta. */
const XR = 3700;
const XZ = 4560;
const Y = luogo.terra(XR);
const P = { da: -1.5, durata: T.su(1, "pensò") + 1.5, passi: 20, yaw: 1.25 };
const FINE = cammina(99, P);
const M = luogo.misura;
const Q = [
  quadro("nostalgia", [testaDi("rocco", XR, Y, { dx: 440 })], { misura: M, testa: 0.4, davanti: 0.6 }),
  quadro("tenerezza", [testaDi("zara", XZ, Y, { dx: -10 }), testaDi("rocco", XR, Y, { dx: 440 })], { misura: M, testa: 0.42, su: 0.5 }),
];
function attori(i: Istante): Attore[] {
  const { t } = i;
  const m = cammina(t, P);
  const z = va(t, -1.5, P.durata - 0.2, 1300);
  const volta = rampa(t, T.a(1) - 1.1, T.a(1) - 0.2);
  const giu = rampa(t, T.da(2) - 0.1, T.da(2) + 0.9);
  const quasi = rampa(t, T.su(1, "chiudo"), T.su(1, "occhi") + 0.2) - rampa(t, T.su(1, "e li tenne"), T.su(1, "e li tenne") + 0.6);
  const ride = rampa(t, T.a(3) - 0.5, T.a(3) + 0.6);
  return [
    rocco(i, XR + (m.dx - FINE.dx) / FINE.scala, luogo.terra(XR + (m.dx - FINE.dx) / FINE.scala) + (m.dy - FINE.dy) / FINE.scala, {
      ...m.posa, testaYaw: 1.05, testaPitch: 0.14 + (m.posa.testaPitch ?? 0) + 0.3 * giu, chiuso: 0.05 + 0.3 * quasi, gx: 0.2, gy: 0.1 + 0.6 * giu, sorriso: lerp(0.15, 0.5, Math.max(quasi, ride)), pena: 0.3 - 0.2 * ride,
    }, { scala: m.scala / FINE.scala }),
    zara(i, XZ - 1300 + z.d, luogo.terra(XZ) + 12, {
      ...(z.vivo > 0 ? alPasso(z, 1.2) : { inPiedi: 1, passo: TAU * 2 * volta, ampiezza: 0.7 * Math.sin(Math.PI * volta), yaw: lerp(1.2, -0.7, volta), testaYaw: lerp(1.1, -0.75, volta) }), testaPitch: -0.26 * volta, gx: -0.35 * volta, gy: -0.55 * volta, sorriso: 0.35 * volta + 0.2 * ride, pup: 0.6,
    }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "gran_guado",
  mondoDa: 310,
  cielo: 2,
  tagli: [{ fino: T.a(0) - 1.6, fuoco: "terra", primoPiano: false }, taglio(Q[0], T.a(1) + 0.1, { primoPiano: false }), taglio(Q[1], 99, { primoPiano: false })],
  camera: (i) => respiro(perTaglio(i, [{ da: [2830, 1270, 1.5], a: [3280, 1260, 1.35] }, Q[0], Q[1]]), i.mondo),
  meteo: () => ({ vento: 0.25, luccichii: 0.5 }),
  attori,
});
