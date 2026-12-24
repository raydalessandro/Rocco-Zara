// s20 · Era esattamente il piano (p.14): tutti attorno a lui, corde, pietre, spalle. Il riccio dà gli ordini dall'alto
// dell'argine. Fagotto arriva con un groviglio, ed è quello che serve.
import { FALCATA_FAGOTTO } from "../../../cel/cast/fagotto/index";
import { passoDi } from "../../../cel/cast/orso/posa";
import { DIGA } from "../../../cel/luoghi/argine";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, agganciato, da, funi, imbraco, sta, tira, tra, va, zara } from "./comune";

const A = 1330;
function attori(i: Istante): Attore[] {
  const [a, b, c] = [22 * tira(i.t, 0), 22 * tira(i.t, 1.4), 22 * tira(i.t, 2.6)];
  const lui = agganciato(i, { brina: 0.25 });
  const squadra = [
    sta(i, "stambecco", 3, 3960 + a, A - 30, { yaw: 1.1, testaYaw: -0.4, testaPitch: 0.1, seme: 2, spinge: 0.9 }),
    sta(i, "giurato", 4, 4330 + b, A - 20, { yaw: 1.1, testaYaw: 0.1, seme: 1, spinge: 0.8 }),
    sta(i, "capocava", 1, 2140 - b, A, { yaw: -0.5, testaYaw: 0.6, mani: [[-10, -112, 58], [12, -106, 60]], china: -0.18, testaPitch: -0.05 }),
    zara(i, 2430 - c, A + 30, { yaw: 0.75, testaYaw: 0.8, testaPitch: -0.2, gx: 0.4, gy: -0.3, coda: 0.3, orecchie: [0.3, 0.3] }),
  ];
  if (i.taglio.n === 0) {
    // il capocorda, piccolo, in cima alle pietre
    const ordina = da(i, "Fermo il grosso", -0.3, 0.4);
    const m = va(i.t, -1.4, 2.1, 340);
    return [lui, sta(i, "riccio", 2, 1980 + m.d, DIGA.cima + 8, { capo: 1, yaw: 1, ritta: tra(0.4, 1, ordina), testaYaw: 0.7, testaPitch: 0.25, mani: [[-34, -96, 50], [40, -118, 44]], opera: ordina, passo: passoDi(m.d, 80), ampiezza: m.vivo, gy: 0.5 }, { scala: 1.25, appoggia: true }), ...squadra];
  }
  const f = va(i.t, i.taglio.da + 0.2, 3, 1040);
  const mostra = da(i, "che per una volta", -0.5, 0.7);
  return [
    lui, ...squadra,
    sta(i, "fagotto", 6, 860 + f.d, A + 70, { yaw: tra(1.25, 0.7, mostra), testaYaw: tra(1.1, 0.7, mostra), ritta: mostra, sacca: mostra, ciuffo: mostra, passo: passoDi(f.d, FALCATA_FAGOTTO), ampiezza: f.vivo, testaPitch: -0.1 * mostra, sorriso: 0.3 * mostra, felice: 0.4 * mostra }, { scala: 1.2 }),
  ];
}
function cose(i: Istante): Cosa[] {
  const [a, b, c] = [22 * tira(i.t, 0), 22 * tira(i.t, 1.4), 22 * tira(i.t, 2.6)];
  // le corde partono dalle cinghie, dietro di lui, e vanno da chi tira; quando arriva Fagotto ce n'è una in più
  const nuova = i.taglio.n ? da(i, "quelle giuste", -0.4, 0.8) : 0;
  const tratti: [number, number, number, number][] = [
    [3080, 830, 2170 - b, 1145], [3330, 850, 3900 + a, 1080], [3360, 930, 4290 + b, 1110], [3010, 930, 2440 - c, 1240],
  ];
  if (nuova > 0) tratti.push([1935, 1230, tra(1935, 2990, nuova), tra(1230, 1000, nuova)]);
  return [funi(tratti, 0.88, "dietro"), ...imbraco()];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s20"),
    luogo: "argine",
    mondoDa: 390,
    tagli: [{ fino: 6.65, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2760, 760, 0.72], a: [3060, 850, 0.68], morbida: true }, { da: [2480, 950, 0.74], a: [2780, 930, 0.78], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.3, nebbia: 0.15, piena: 0.92 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "zara", gesto: "tenerezza", su: "quelle giuste", dopo: 0.5 }] },
));
