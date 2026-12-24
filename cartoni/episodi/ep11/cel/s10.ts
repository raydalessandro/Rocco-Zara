// s10 · Non chiese (p.9): il Mercante parla a destra, a sinistra, in alto, mai verso di loro. Rocco lo guarda a lungo, e capisce.
import { fondaleFilm } from "../../../film/colori";
import { TERRA } from "../../../cel/luoghi/anguicorte_mercato_grande";
import { testaDi } from "../../../cel/inquadrature/teste";
import { quadro } from "../../../cel/inquadrature";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { bufalo, limone, mercante, rocco, zara } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s10");
const ROCCO = T.quando("Rocco lo guardò") - 0.3;
const [R, M] = [2560, 3560];

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  // guarda tutti i bordi tranne quello dove stanno loro
  const V: readonly [number, number, number][] = [[0, 1.1, 0], [1.6, 0.2, 0.05], [2.9, 1.2, -0.2], [4.6, 0.45, -0.42], [6.2, 1.25, 0.1], [7.8, 0.3, -0.35], [9.3, 1.2, 0]];
  let [yaw, pitch] = [V[0][1], V[0][2]];
  for (let k = 1; k < V.length; k++) {
    const u = rampa(t, V[k][0], V[k][0] + 0.45);
    yaw = lerp(yaw, V[k][1], u);
    pitch = lerp(pitch, V[k][2], u);
  }
  const parla = t < ROCCO + 1.4 ? Math.max(0, Math.sin(t * 13)) * (0.3 + 0.25 * Math.sin(t * 2.3)) : 0;
  const capisce = rampa(t, ROCCO + 1.7, ROCCO + 2.5);
  return [
    bufalo(i, 4520, 1290, { seme: 3, yaw: 1.1 }),
    mercante(i, M, TERRA, { yaw: 1.05, testaYaw: yaw, testaPitch: pitch, bocca: Math.max(i.bocca("mercante"), 0.7 * parla), sorriso: 0.35, mastica: 0 }),
    rocco(i, R, TERRA + 20, { yaw: 0.9, testaYaw: lerp(0.75, 0.95, rampa(t, 1, 2)), testaPitch: lerp(0.12, 0.3, capisce), gx: lerp(0.35, 0.1, capisce), gy: lerp(-0.2, 0.55, capisce), sorriso: lerp(0, -0.25, capisce), pena: 0.3 + 0.35 * capisce, orecchie: [0.1 + 0.25 * capisce, 0.1 + 0.25 * capisce] }),
    ...(n === 0 ? [zara(i, R + 470, TERRA + 70, { yaw: 0.75, testaYaw: 0.7, testaPitch: -0.14, gy: -0.3, orecchie: [0.15, 0.2], sorriso: -0.2 })] : []),
  ];
}
const T0 = testaDi("rocco", R, TERRA + 20, { dx: 430 });
const Q = quadro("diffidenza", [T0], { verso: 1, testa: 0.44, stringe: 1.07 });
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_mercato_grande",
    fondale: fondaleFilm("ep11", "s10"),
    cielo: 3,
    mondoDa: 555,
    peso: true,
    terreno: true,
    tagli: [{ fino: ROCCO, primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [3270, 880, 0.72], a: [3270, 875, 0.75], morbida: true }, Q]), i.mondo),
    luce: (i) => limone("s10", i.t / i.durata),
    meteo: () => ({ vento: 0.12, piena: 1 }),
    attori,
  },
  { gesti: [{ chi: "zara", gesto: "dubbio", su: "in faccia nessuno", dopo: 0.3 }], vita: { mercante: 0.6 } },
), { quanto: 0.6 });
