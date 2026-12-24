// s24 · Era il piano (p.14): la stessa inquadratura, ferma. In mezzo, nel posto vuoto, spunta un ciuffo rosso.
import { POSTI } from "../../../cel/luoghi/orlo_ciglio";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { detta, fagotto, luceDi } from "./comune";
import { CAMERA, spalle } from "./s23";

function attori(i: Istante): Attore[] {
  const { t } = i;
  const su = rampa(t, 0, 0.5);
  const giu = rampa(t, detta(i, "vi aiuto").a + 0.3, detta(i, "vi aiuto").a + 1.1);
  return [
    ...spalle(i, giu),
    fagotto(i, POSTI.mezzo + 90, POSTI.y + lerp(150, 34, su), { ritta: 1, yaw: 2.9, testaYaw: 2.9 + 0.5 * Math.sin(t * 1.6) * rampa(t, 2.4, 3) * (1 - giu), testaPitch: -0.05, ciuffo: lerp(1.2, 0.6, su), coda: 0.8 }, { appoggia: su >= 1 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_ciglio",
    ...luceDi("s24"),
    cielo: 1,
    mondoDa: 512,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: () => CAMERA,
    meteo: () => ({ vento: 0.3, luccichii: 0.6 }),
    attori,
  },
  {},
), { quanto: 0.5 });
