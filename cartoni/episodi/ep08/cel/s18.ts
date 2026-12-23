// s18 · Un-due (p.14): il passo si sente prima di vedere chi è. Un punto bruno al centro del vuoto, che sale. Zara e Rocco,
// ancora ai bordi, si voltano dalla stessa parte.
import { doppioPasso } from "../../../cel/cast/orso/posa";
import { P_SENTIERO, SENTIERO, luogo } from "../../../cel/luoghi/pietre_incise";
import type { Attore, Camera, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, LITE, da, rocco, sta, tra, uno, zara } from "./comune";

const camera = (i: Istante): Camera => respiro(camTra([1610, 900, 0.62], [1610, 900, 0.64], i.t / i.durata), i.mondo);
/** Un punto dello strato lontano, portato dove stanno le figure: la stessa parallasse del palco. */
function laggiu(cam: Camera, [x, y]: readonly number[]): { x: number; y: number; scala: number } {
  const m = luogo.misura;
  const z = Math.max(m.zMin, m.z0 * Math.pow(cam.z / m.z0, P_SENTIERO));
  const k = z / cam.z;
  return { x: cam.x + (x - lerp(m.cx, cam.x, P_SENTIERO)) * k, y: cam.y + (y - lerp(m.cy, cam.y, P_SENTIERO)) * k, scala: k };
}
function attori(i: Istante): Attore[] {
  const o = doppioPasso(i.t);
  // sale dal fondo del sentiero: ogni passo doppio è un pezzetto di strada
  const u = Math.min(1, 0.05 + o.strada / 3400);
  const q = u * (SENTIERO.length - 1) * 0.44;
  const n = SENTIERO.length - 1 - q;
  const [a, b] = [SENTIERO[Math.floor(n)], SENTIERO[Math.min(SENTIERO.length - 1, Math.floor(n) + 1)]];
  const f = n - Math.floor(n);
  const p = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  const g = laggiu(camera(i), p);
  const verso = a[0] - b[0] > 0 ? 1 : -1;
  // le orecchie prima, poi la testa, poi tutti
  const sente = liscio(da(i, "Fu allora", -0.6, 0.5));
  const volta = liscio(da(i, "un punto bruno", -0.6, 1));
  const lui = liscio(da(i, "un punto bruno", 0, 1));
  const casa = liscio(da(i, "un suono di casa", -0.6, 1.2));
  return [
    sta(i, "orso", 1, g.x, g.y + 6, { ritta: 0, fascia: 1, yaw: 0.9 * verso, testaPitch: 0.1, passo: o.passo, ampiezza: 1 }, { scala: g.scala * lerp(0.13, 0.27, u), bocca: "", appoggia: false }),
    uno(i, "giurato", 4, 2620, 1290, 0, 0, { yaw: tra(0.6, -0.9, casa), testaYaw: tra(0.6, -1.1, casa), testaPitch: 0.1 }, { scala: 0.75 }),
    uno(i, "capocava", 1, 2830, 1310, 0, 0, { yaw: 0.5, testaYaw: tra(0.4, -0.95, liscio(da(i, "La fila dei", 0.3, 0.8))), testaPitch: 0.05 }, { scala: 0.75 }),
    rocco(i, LITE.rocco + 60, LITE.y + 30, { yaw: -0.8, siede: 1, testaYaw: tra(-0.3, -1.1, lui), testaPitch: tra(0.32, 0.06, lui), collo: 22 * (1 - lui), orecchie: [tra(0.4, -0.25, sente), tra(0.4, -0.15, sente)], pena: tra(0.75, 0.2, casa), sorriso: tra(-0.3, 0.15, casa), gx: -0.3 * lui, pup: 0.56 }, { scala: 0.8 }),
    zara(i, LITE.zara - 640, LITE.y + 30, { yaw: tra(-1.2, 0.95, volta), inPiedi: 1, ampiezza: 0.8 * Math.sin(Math.PI * volta), passo: volta * Math.PI * 2 + 0.001, testaYaw: tra(-1.6, 1.15, volta), testaPitch: tra(0.16, -0.02, volta), orecchie: [tra(0.45, -0.1, sente), tra(0.45, -0.1, sente)], coda: tra(0.35, 0.8, volta), sorpresa: 0.4 * volta * (1 - casa), sorriso: tra(-0.3, 0.1, casa), gx: 0.3 * volta }, { scala: 0.8 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s18"),
    luogo: "pietre_incise",
    mondoDa: 420,
    tagli: [{ fino: 99, primoPiano: false }],
    camera,
    meteo: () => ({ vento: 0.3 }),
    attori,
  },
  { vita: 0.7 },
), { seme: 3 });
