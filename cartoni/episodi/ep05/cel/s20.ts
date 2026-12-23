// s20 · Fermo il grosso (p.13): un'inquadratura sola, ferma dall'alba al sole alto. Attorno a lui tutto corre: il riccio, le corde,
// il molo che torna su un pezzo alla volta. Lui tiene il palo, e non si muove.
import { FALCATA_GIURATO } from "../../../cel/cast/giurato";
import { FALCATA_RICCIO } from "../../../cel/cast/riccio";
import { POSE, dove } from "../../../cel/cast/rocco/moto";
import { LUCE_ALBA_ROSA } from "../../../cel/luoghi/forterocca/comune/fuochi";
import { MAESTRO, MOLO } from "../../../cel/luoghi/conca_molo_vuoto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { mescolaLuce } from "../../../cel/motore/luci";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { luceFilm } from "../../../film/colori";
import { alla, capocorda, muto, riccio, rocco } from "./comune";

/** Rocco con la fronte sul palo maestro, corno compreso. È la stessa posa in s20 e s21. */
export const TIENE = { ...POSE.regge, yaw: -1.15, testaYaw: -1.05, testaPitch: 0.16, collo: 10, sorriso: 0, orecchie: [0.25, 0.25] as [number, number] };
export const R = { x: MAESTRO.x + 20 - dove(TIENE, "base").x, y: MOLO.piedi + 40 };
export const CAMERA = { x: 2900, y: 890, z: 0.7 };
/** Quanta giornata è passata, 0 alba … 1 sole alto. */
const giornata = (i: Istante) => clamp((i.t - 1.2) / (i.durata - 2.6));
function attori(i: Istante): Attore[] {
  const { t } = i;
  const g = giornata(i);
  const arriva = rampa(t, 0.3, alla(i, "poi la fronte") + 0.2);
  // chi corre: ognuno attraversa il quadro a tempo suo, di qua e di là
  const corre = (n: number, v: number, da: number, verso: 1 | -1) => {
    const strada = (v * (t + da)) % 3400;
    return { x: verso > 0 ? 1250 + strada : 4650 - strada, d: v * (t + da), yaw: 1.3 * verso, n };
  };
  const passo = (d: number, falcata: number) => ({ passo: (d / Math.sin(1.3) / falcata) * Math.PI * 2 + 0.001, ampiezza: 1 });
  const [a, b, c, e] = [corre(1, 520, 0, 1), corre(2, 610, 3.1, -1), corre(3, 300, 1.4, 1), corre(4, 340, 5.6, -1)];
  const grida = t > alla(i, "Fermo il grosso") - 1.2 && t < alla(i, "Leghiamo noi") + 2;
  return [
    muto(i, a.x, 1244, { seme: 1, yaw: a.yaw, testaYaw: a.yaw, ...passo(a.d, FALCATA_GIURATO) }),
    muto(i, b.x, 1252, { seme: 2, yaw: b.yaw, testaYaw: b.yaw, ...passo(b.d, FALCATA_GIURATO) }),
    rocco(i, R.x + 60 * (1 - arriva), R.y, { ...TIENE, collo: lerp(-8, TIENE.collo, arriva), chiuso: 0.25 * g, fiato: 0, resp: 0.5 * Math.sin(t * 1.1) }),
    riccio(i, c.x, 1300, { seme: 3, yaw: c.yaw, corda: 1, ...passo(c.d, FALCATA_RICCIO) }),
    riccio(i, e.x, 1322, { seme: 5, yaw: e.yaw, ...passo(e.d, FALCATA_RICCIO) }),
    capocorda(i, 2290, 1310, { ritta: 1, yaw: grida ? 0.7 : 0.2, testaYaw: grida ? 0.75 : 0.9 * Math.sin(t * 1.9), testaPitch: grida ? -0.2 : 0 }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "conca_molo_vuoto",
    fondale: "giorno",
    cielo: 5,
    mondoDa: 600,
    peso: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: () => CAMERA,
    luce: (i) => mescolaLuce(LUCE_ALBA_ROSA, luceFilm("ep05", "s21"), rampa(giornata(i), 0.1, 0.75)),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose: (i) => [{ tipo: "crollo", piano: "dietro", dati: { u: 0, nuovo: true, fatti: 0.3 + 0.7 * giornata(i) } }],
  },
  {},
);
