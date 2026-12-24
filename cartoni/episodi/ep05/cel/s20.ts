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
import { popola } from "../../../cel/vita";
import { luceFilm } from "../../../film/colori";
import { alla, capocorda, muto, riccio, rocco } from "./comune";

/** Rocco nell'acqua bassa, con la fronte sul palo maestro, corno compreso. È la stessa posa in s20 e s21. */
export const TIENE = { ...POSE.regge, yaw: -1.15, testaYaw: -1.05, testaPitch: 0.16, collo: 10, sorriso: 0, orecchie: [0.25, 0.25] as [number, number], acqua: 88, bagnato: 0.25 };
export const R = { x: MAESTRO.x + 20 - dove(TIENE, "base").x, y: MOLO.piedi + 320 };
export const CAMERA = { x: 2470, y: 930, z: 0.68 };
/** Quanta giornata è passata, 0 alba … 1 sole alto. */
const giornata = (t: number, durata: number) => clamp((t - 1.2) / (durata - 2.6));
/** Quanti pezzi del molo ci sono già: all'alba solo il primo tratto. */
const fatti = (t: number, durata: number) => 0.47 + 0.53 * giornata(t, durata) ** 0.8;
const PASSO = 1 / 24;
const CAMPATA = (MOLO.a - MOLO.da) / 9;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const g = giornata(i.t, i.durata);
  const arriva = rampa(t, 0.3, alla(i, "poi la fronte") + 0.2);
  // chi corre sta sulla banchina e sul pezzo di molo che c'è già: avanti e indietro, sempre più lontano
  const corre = (v: number, da: number, falcata: number) => {
    let [x, verso, strada] = [1000 + da, 1, 0];
    let gira = 1;
    for (let q = 0; q < t; q += PASSO) {
      const orlo = MOLO.da + Math.max(1, Math.round(fatti(q, i.durata) * 15) - 6) * CAMPATA - 130;
      if (x > orlo) verso = -1;
      if (x < 820) verso = 1;
      gira = clamp(gira + verso * PASSO * 5, -1, 1);
      x += v * gira * PASSO;
      strada += v * Math.abs(gira) * PASSO;
    }
    // si gira con un saltello: le zampe non strisciano
    const salto = 1 - gira * gira;
    return { x, su: 44 * salto, posa: { yaw: 1.3 * gira, testaYaw: 1.25 * gira, passo: (strada / Math.sin(1.3) / falcata) * Math.PI * 2 + 0.001, ampiezza: 1 } };
  };
  const [a, b, c, e] = [corre(430, 100, FALCATA_GIURATO), corre(500, 340, FALCATA_GIURATO), corre(250, 220, FALCATA_RICCIO), corre(280, 20, FALCATA_RICCIO)];
  const grida = t > alla(i, "Fermo il grosso") - 1.2 && t < alla(i, "Leghiamo noi") + 2;
  return [
    muto(i, a.x, 1234 - a.su, { seme: 1, ...a.posa }, { appoggia: a.su < 1 }),
    muto(i, b.x, 1246 - b.su, { seme: 2, ...b.posa }, { appoggia: b.su < 1 }),
    capocorda(i, 1420, 1254, { ritta: 1, yaw: grida ? 0.7 : 0.2, testaYaw: grida ? 0.75 : 0.9 * Math.sin(t * 1.9), testaPitch: grida ? -0.2 : 0 }),
    riccio(i, c.x, 1246 - c.su, { seme: 3, corda: 1, ...c.posa }, { appoggia: c.su < 1 }),
    riccio(i, e.x, 1250 - e.su, { seme: 5, ...e.posa }, { appoggia: e.su < 1 }),
    rocco(i, R.x + 60 * (1 - arriva), R.y, { ...TIENE, collo: lerp(-8, TIENE.collo, arriva), chiuso: 0.25 * g, fiato: 0, resp: 0.5 * Math.sin(t * 1.1) }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "conca_molo_vuoto",
    fondale: "giorno",
    cielo: 5,
    mondoDa: 600,
    peso: true,
    terreno: true,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: () => CAMERA,
    luce: (i) => mescolaLuce(LUCE_ALBA_ROSA, luceFilm("ep05", "s21"), rampa(giornata(i.t, i.durata), 0.1, 0.75)),
    meteo: () => ({ vento: 0.2 }),
    attori,
    cose: (i) => [{ tipo: "crollo", piano: "dietro", dati: { u: 0, nuovo: true, fatti: fatti(i.t, i.durata) } }],
  },
  {},
));
