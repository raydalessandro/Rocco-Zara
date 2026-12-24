// s25 · Il doppio passo (p.17): lo stesso solco di s03, la stessa inquadratura. Stavolta l'orso c'è, senza fascia. Le
// finestre si spengono una dopo l'altra.
import { doppioPasso } from "../../../cel/cast/orso/posa";
import { FINESTRE, SOLCO } from "../../../cel/luoghi/forterocca_porta";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, PORTA, da, dice, rocco, sta, tra, zara } from "./comune";

function attori(i: Istante): Attore[] {
  // avanti nel solco; si ferma per la sua frase; e torna indietro
  const frase = dice(i, "La parola era");
  const o = doppioPasso(Math.min(i.t, frase - 0.5) + 0.4);
  const fermo = liscio(rampa(i.t, frase - 0.6, frase));
  const volta = liscio(da(i, "E la Conca", -0.4, 1));
  const r = doppioPasso(Math.max(0, i.t - dice(i, "E la Conca") - 0.6));
  const yaw = tra(1.25, -1.25, volta);
  const gente = liscio(da(i, "quel passo", 0, 1.4));
  return [
    sta(i, "orso", 1, SOLCO.da - 590 + o.strada - r.strada, SOLCO.y, {
      ritta: 0, fascia: 0, yaw, testaYaw: tra(yaw * 0.9, 0.35, fermo * (1 - volta)), testaPitch: 0.1 - 0.06 * fermo, passo: o.passo + r.passo, ampiezza: Math.max(1 - fermo, Math.sin(Math.PI * volta), rampa(volta, 0.8, 1)), sorriso: 0.12, triste: 0.15,
    }, { bocca: "giurato" }),
    zara(i, 2930, 1440, { yaw: -0.8, testaYaw: tra(-0.9, -0.75, fermo), testaPitch: -0.05, chiuso: 0.45 * gente, sorriso: 0.25, gx: -0.35 }),
    rocco(i, 3610, 1420, { yaw: -0.95, testaYaw: -0.9, testaPitch: 0.05 + 0.06 * gente, chiuso: 0.5 * gente, sorriso: 0.35, orecchie: [-0.15, 0], gx: -0.35 }),
  ];
}
function cose(i: Istante): Cosa[] {
  const spegni = rampa(i.t, dice(i, "E la Conca") + 0.4, i.durata - 0.6);
  return [{ tipo: "lumi", dati: { dove: FINESTRE, accesi: 4 - 3.4 * spegni, lume: 5 } }];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s25"),
    luogo: "forterocca_porta",
    mondoDa: 530,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro(camTra(PORTA.da, PORTA.a, i.t / i.durata), i.mondo),
    meteo: () => ({ vento: 0.12, nebbia: 0.2 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "rocco", gesto: "sollievo", su: "tornò a dormire", dopo: 0.4 }], vita: 0.8 },
));
