// s19 · Il passo sul suo passo (p.17): le zampe di Rocco tremano, e camminano. Zara entra dal lato scoperto e lo chiude: stavolta ripara lei.
import { cammina } from "../../../cel/cast/rocco/moto";
import { PIANA, luogo } from "../../../cel/luoghi/piana";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, rocco, va, zara } from "./duello";
import { tempi } from "../../ep11/cel/tempi";

const T = tempi("ep12", "s19");
const DUE = T.quando("Zara gli camminò") - 2.2;
const suolo = (x: number) => luogo.terra!(x);
const CAMMINO = { da: -3, durata: T.durata + 8, passi: 2 * Math.round((T.durata + 8) / 1.7), yaw: 1.28 };
const STRADA = cammina(99, CAMMINO).dx;
const INIZIO = cammina(0, CAMMINO).dx;
const X = PIANA + 100;
const dove = (t: number) => X + cammina(t, CAMMINO).dx - INIZIO;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const c = cammina(t, CAMMINO);
  const x = dove(t);
  // il tremito resta, poi si calma quando i due passi diventano uno
  const trema = lerp(1, 0.25, rampa(t, T.quando("il passo sul suo") - 0.5, T.durata));
  const io = rocco(i, x, suolo(x) + c.dy, { ...c.posa, trema, testaYaw: 1.1, testaPitch: 0.3 + (c.posa.testaPitch ?? 0), collo: 26, pena: 0.5, sorriso: -0.05, chiuso: 0.25, orecchie: [0.45, 0.45] }, { scala: c.scala });
  if (i.taglio.n === 0) return [io];
  // lei arriva da dietro e gli si mette accanto, dalla nostra parte; poi il passo è lo stesso
  const m = va(t, CAMMINO.da, CAMMINO.durata, STRADA);
  const d0 = va(0, CAMMINO.da, CAMMINO.durata, STRADA).d;
  const arriva = va(t, DUE - 1, 5.2, 900);
  const d = m.d - d0 + arriva.d - 900;
  return [io, zara(i, X + d - 60, suolo(X + d) + 105, { ...alPasso({ d, vivo: 1 }, 1.28), testaYaw: 1.2, testaPitch: 0.02, orecchie: [0.1, 0.1], sorriso: 0, coda: 0.1 })];
}
export const regia: Regia = popola(recita(
  {
    luogo: "piana",
    fondale: fondaleFilm("ep12", "s19"),
    cielo: 6,
    mondoDa: 1175,
    peso: true,
    terreno: true,
    tagli: [{ fino: DUE, primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 1 }],
    // al loro passo, senza tagli
    camera: (i) => respiro(i.taglio.n === 0
      ? { x: dove(i.t) + 60, y: suolo(dove(i.t)) - 390, z: 1.08 }
      : { ...camTra([0, 960, 0.84], [0, 960, 0.7], i.taglio.u, true), x: dove(i.t) + 130 }, i.mondo),
    luce: (i) => luceFilm("ep12", "s19", i.t / i.durata),
    meteo: () => ({ vento: 0.25 }),
    attori,
  },
  { vita: { zara: 0.5 } },
));
