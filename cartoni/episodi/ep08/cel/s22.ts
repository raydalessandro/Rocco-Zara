// s22 · Una mantenuta (p.16): la Leonessa al centro scioglie un nodo dal cordone; poi il nodo, accanto alla fascia: due
// cose piccole su una pietra grande.
import { PIANO } from "../../../cel/luoghi/pietre_incise_lastra";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { attorno } from "./cerchio";
import { FILM, da, dice, sta, tra } from "./comune";

/** Il nodo tocca la pietra subito dopo «lucido d'anni». */
const posato = (i: Istante) => i.t > dice(i, "Noi della Conca") - 0.35;
function attori(i: Istante): Attore[] {
  const k = liscio(da(i, "sciolse", -0.6, 0.8));
  const posa = liscio(da(i, "lucido", -0.2, 1));
  const dopo = liscio(da(i, "Noi della Conca", 0, 0.9));
  const z = dice(i, "sciolse");
  return [
    ...attorno(i, {}),
    sta(i, "leonessa", 1, 2320, 1240, {
      yaw: tra(0.12, 0.35, posa * (1 - dopo)), testaYaw: tra(tra(0.1, 0.3, posa), 0.2, dopo), testaPitch: tra(tra(0.05, 0.28, k), 0, dopo), gy: tra(0.5 * k, 0, dopo), gx: 0.15, sorriso: 0.12 * dopo,
      // la zampa al cordone, poi giù sulla pietra
      zampaA: [tra(-6 + 7 * Math.sin((i.t - z) * 4.2) * (1 - posa), -34, posa), tra(-168, -14, posa), tra(66, 112, posa)], zampaSu: k * (1 - dopo), collo: tra(0.4, 0.1, k * (1 - dopo)),
    }),
  ];
}
function cose(i: Istante): Cosa[] {
  const c: Cosa[] = [{ tipo: "fascia", piano: "davanti", dati: { x: PIANO.fascia[0], y: PIANO.fascia[1], posa: 1 } }];
  if (posato(i)) c.push({ tipo: "nodo_vecchio", piano: "davanti", dati: { x: PIANO.nodo[0], y: PIANO.nodo[1], s: 1.15, sciolto: 0.15, corda: 0 } });
  return c;
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s22"),
    luogo: "pietre_incise_lastra",
    mondoDa: 480,
    tagli: [{ fino: 8.25, primoPiano: false }, { fino: 11.95, primoPiano: false }, { fino: 99, primoPiano: true, sfuma: 0.6 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2320, 930, 0.78], a: [2320, 960, 1], morbida: true }, { da: [2340, 980, 1.06], a: [2340, 975, 1.1] }, { da: [2310, 1290, 1.5], a: [2320, 1290, 1.6] }]), i.mondo),
    meteo: () => ({ vento: 0.12 }),
    attori,
    cose,
  },
  { gesti: [{ chi: "leonessa", gesto: "fierezza", su: "diamo ciò che vale", dopo: 0.3, forza: 0.7 }], vita: 0.8 },
));
