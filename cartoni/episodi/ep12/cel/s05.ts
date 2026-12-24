// s05 · Il campo (p.5): dall'alto, il cerchio. Una zampa tocca il limite, ed entra. Dopo un poco, dall'altra parte, l'altra.
import { cammina } from "../../../cel/cast/rocco/moto";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { Y, cammino, lui, rocco } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s05");
const LIMITE = T.quando("Rocco toccò") - 0.6;
const LUI = T.fine("Ed entrò") + 0.1;
/** Il cerchio dall'alto: lo stesso sguardo torna in s17. */
export const DALL_ALTO = [2120, 1200, 0.52] as const;

function attori(i: Istante): Attore[] {
  const { t } = i;
  if (i.taglio.n === 1) {
    const c = cammina(t, { da: LIMITE + 0.3, durata: 3.4, passi: 4, yaw: 1.25 });
    return [rocco(i, 2560 + c.dx, Y + 30 + c.dy, { ...c.posa, testaYaw: 1.15, testaPitch: 0.36 + (c.posa.testaPitch ?? 0), collo: 20 }, { scala: c.scala })];
  }
  if (i.taglio.n === 2) {
    const m = cammino("mastino", t, LUI - 0.2, 2.6, -430);
    return [lui(i, 5420 + m.dx, Y, { yaw: -1.15, testaYaw: -1.1, ...m.posa })];
  }
  return [];
}
const cose = (i: Istante): Cosa[] => (i.taglio.n > 0 ? [] : [{ tipo: "orme", piano: "dietro", dati: { entrano: 0.2 + 0.72 * rampa(i.t, 0.5, LIMITE - 0.8, (x) => x), escono: 0, zara: false } }]);
export const regia: Regia = recita(
  {
    luogo: "valico_alto",
    fondale: fondaleFilm("ep12", "s05"),
    cielo: 2,
    mondoDa: 898,
    peso: true,
    terreno: true,
    tagli: [{ fino: LIMITE, primoPiano: false }, { fino: LUI, primoPiano: false, luogo: "valico", sfuma: 0.8 }, { fino: 99, primoPiano: false, luogo: "valico" }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [...DALL_ALTO], a: [...DALL_ALTO] },
      // solo le zampe: il muso resta fuori dal quadro
      { da: [2800, 1295, 1.95], a: [2830, 1295, 1.95], morbida: true },
      { da: [4960, 1295, 1.95], a: [4950, 1295, 1.95], morbida: true },
    ]), i.mondo),
    luce: (i) => luceFilm("ep12", "s05", i.t / i.durata),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose,
  },
  {},
);
