// s06 sul set · Tre cariche (p.6): un movimento solo, all'inizio. La camera gira piano attorno ai due che si misurano.
// Poi l'uso, a voce bassa, e i tre sguardi fermi: il peso, il fiato, la fronte. Il fiato e la fronte
// stanno nello stesso quadro: le due parole sono a mezzo secondo l'una dall'altra. Il corno resta fuori dalla fila.
import { set as diRocco } from "../../../cel/cast/rocco/set";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { campo, giroLento, soggetto } from "../../../cel/set/mosse";
import { luceFilm } from "../../../film/colori";
import { lui, rocco } from "../cel/duello";
import { tempi } from "../../ep11/cel/tempi";
import { MASTINO, ROCCO, VERSO_LUI, VERSO_ROCCO, fra, nelMondo, sulSet } from "./comune";

const T = tempi("ep12", "s06");
const USO = T.quando("La seconda dice") - 0.2;
const CHI = T.quando("Chi resta") - 0.4;
const CORNO = T.quando("E il corno") - 0.3;
const PESO = T.quando("Rocco mise") - 0.4;
const FIATO = T.quando("Il fiato") - 0.25;
const FUORI = T.quando("Il corno lo lasciò") - 0.2;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const pianta = rampa(t, PESO + 0.7, PESO + 1.5);
  // il corno esce dalla linea, piano
  const via = rampa(t, FUORI + 0.3, FUORI + 2.4);
  const io = rocco(i, ...ROCCO, { yaw: VERSO_LUI, testaYaw: lerp(1.36, 0.8, via), testaPitch: lerp(0.08, 0.16, pianta), pianta, collo: 14 * pianta, gx: lerp(0.1, 0.6, via), pena: 0.2, sorriso: -0.05, orecchie: [0.15, 0.15], resp: 1.2 * Math.sin(t * 1.7) });
  const cane = lui(i, ...MASTINO, { yaw: VERSO_ROCCO, testaYaw: -1.36, testaPitch: 0.03 });
  // da vicino uno è solo: il muso dell'altro, più avanti, gli taglierebbe il quadro
  if (i.taglio.n === 1) return [cane];
  return i.taglio.n > 2 ? [io] : [io, cane];
}
const DUE = fra();
const SOLO = soggetto(diRocco, ROCCO, { corpo: VERSO_LUI });
const MOSSE = [
  giroLento(DUE.campo("diffidenza", { tra: 0.4, testa: 0.3, sopra: 40, alto: 0.44, lente: 1800, stringe: 1, fuori: -7 }), 22),
  DUE.controcampo("diffidenza", 1, { testa: 0.46, stringe: 1, fuori: 44, posto: 0.36, alto: 0.42 }),
  DUE.campo("quiete", { tra: 0.4, testa: 0.3, sopra: 10, alto: 0.44, lente: 1900, stringe: 1, fuori: -14 }),
  DUE.controcampo("coraggio", 0, { testa: 0.44, stringe: 1, fuori: 48 }),
  // il peso: le zampe, dal basso
  campo("paura", [{ ...SOLO, x: ROCCO[0], su: 130, testa: 300 }], { testa: 0.62, posto: 0.5, alto: 0.6, sopra: 60, stringe: 1, fuori: 62 }),
  DUE.controcampo("coraggio", 0, { testa: 0.86, stringe: 1, fuori: 52, posto: 0.46, alto: 0.6 }),
  DUE.controcampo("coraggio", 0, { testa: 0.5, stringe: 1, fuori: 40, posto: 0.42 }),
];
const f = (t: number, da: number) => ((((t - da) % 3.4) + 3.4) % 3.4) / 2.2;
export const regia: Regia = sulSet("s06", {
  mondoDa: 918,
  tagli: [{ fino: USO }, { fino: CHI }, { fino: CORNO }, { fino: PESO }, { fino: FIATO }, { fino: FUORI }, { fino: 99 }],
  obiettivo: (i) => MOSSE[i.taglio.n].a(i.taglio.n === 0 ? rampa(i.t, 0, USO - 0.5) : 0),
  sfoca: (i) => [1, 3, 1, 3.5, 1.5, 4.5, 3.5][i.taglio.n],
  luce: (i) => luceFilm("ep12", "s06", i.t / i.durata),
  lunga: 0.7,
  meteo: () => ({ vento: 0.12 }),
  attori,
  cose: (i, o) => (i.taglio.n === 5 ? [nelMondo(o, "fiato", [-100, 470, 60], { u: f(i.t, FIATO + 0.15), verso: 1 })] : []),
});
