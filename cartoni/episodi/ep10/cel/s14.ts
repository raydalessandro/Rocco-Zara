// s14 · Qui (p.13): Rocco rallenta da solo fino al centro esatto. Poi dall'alto, piccolo, dentro il cerchio.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { CENTRO } from "../../../cel/luoghi/anguicorte_cerchio";
import { CERCHIO } from "../../../cel/luoghi/anguicorte_mercato";
import { cammina } from "../../../cel/cast/rocco/moto";
import { EP10 } from "../copione";
import { alPasso, gira, rocco, tempi, va, zara, zolla } from "./comune";

const T = tempi(EP10, "s14");
const P = { da: -1.5, durata: T.a(0) + 1.2, passi: 9, yaw: 1.15 };
const F = cammina(99, P);
const ALTO = T.a(1) + 0.9;
function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 2) return [];
  const m = cammina(t, P);
  const z = va(t, -1.5, T.a(0) - 0.6, 620);
  const sente = rampa(t, T.a(0) - 0.2, T.a(0) + 0.6);
  return [
    zolla(i, 4560, 1290, { yaw: -0.95, testaYaw: -0.88, collo: -0.2, testaPitch: 0.1, chiuso: 0.08, gx: -0.4, gy: 0.3, orecchie: [-0.1, -0.1] }),
    rocco(i, CERCHIO.x + (m.dx - F.dx) / F.scala, CERCHIO.y + (m.dy - F.dy) / F.scala, { ...m.posa, testaYaw: 1, testaPitch: lerp(0.08, 0.26, sente) + (m.posa.testaPitch ?? 0), gx: 0.1, gy: 0.75 * sente, pup: 0.55, sorriso: 0.1 * sente, pena: 0.25, orecchie: [-0.1 * sente, 0.2 * sente] }, { scala: m.scala / F.scala }),
    zara(i, 1780 + z.d, 1440, { ...(z.vivo > 0 ? alPasso(z, 1.2) : { inPiedi: 1, ampiezza: 0, yaw: 1.2, testaYaw: 1.05 }), testaPitch: -0.08, gx: 0.3, pup: 0.62 }),
  ];
}
export const regia: Regia = gira(T, {
  luogo: "anguicorte_mercato",
  mondoDa: 288,
  tagli: [{ fino: T.a(0) + 0.15 }, { fino: ALTO, fuoco: "figure", primoPiano: false }, { fino: 99, sfuma: 1.3, luogo: "anguicorte_cerchio", primoPiano: false }],
  camera: (i) => respiro(perTaglio(i, [
    { da: [3000, 900, 0.62], a: [3100, 900, 0.68], morbida: true },
    { da: [3280, 860, 1.05], a: [3280, 860, 1.14], morbida: true },
    { da: [CENTRO.x, CENTRO.y, 1], a: [CENTRO.x, CENTRO.y, 0.58], morbida: true },
  ]), i.mondo),
  meteo: () => ({ vento: 0.04, nebbia: 0.1 }),
  attori,
  cose: (i) => (i.taglio.n === 2 ? [
    { tipo: "dallalto", dati: { chi: "rocco", x: CENTRO.x, y: CENTRO.y, gira: 0, scala: 1.25 } },
    { tipo: "dallalto", dati: { chi: "zara", x: CENTRO.x - 900, y: CENTRO.y + 210, gira: -0.2, scala: 1.25 } },
    { tipo: "dallalto", dati: { chi: "zolla", x: CENTRO.x + 1120, y: CENTRO.y - 160, gira: 3, scala: 1.45 } },
  ] : []),
});
