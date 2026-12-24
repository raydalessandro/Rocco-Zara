// s24 · Il secondo nodo (p.16): da vicino, la corda gira attorno al nodo della Conca, e stringe. Poi il quadro si apre: il
// comune, le creste, il mare.
import { PIANO } from "../../../cel/luoghi/pietre_incise_lastra";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { liscio, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, dice, rocco, sta, tra, uno, zara } from "./comune";

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) return [];
  const e = dice(i, "L'evviva");
  // l'evviva: corto, e tutti i musi in su, uno dopo l'altro
  const su = (n: number) => liscio(rampa(i.t, e - 0.3 + n * 0.1, e + 0.3 + n * 0.1)) * (1 - 0.75 * liscio(rampa(i.t, e + 2 + n * 0.1, e + 2.8 + n * 0.1)));
  const grida = (n: number) => 0.7 * rampa(i.t, e, e + 0.15) * (1 - rampa(i.t, e + 0.9, e + 1.3)) * (0.7 + 0.3 * Math.sin(i.t * 20 + n));
  const eco = liscio(da(i, "e l'eco", 0, 1));
  const S = 0.5;
  const g = (chi: "giurato" | "stambecco" | "capocava" | "riccio", seme: number, x: number, y: number, n: number) => {
    const v = x < 3300 ? 1 : -1;
    return uno(i, chi, seme, x, y, 0, 0, { yaw: 0.6 * v, testaYaw: tra(0.7 * v, 0.15 * v, eco), testaPitch: -0.32 * su(n), bocca: grida(n), sorriso: 0.3 }, { scala: S });
  };
  return [
    g("stambecco", 3, 2560, 1262, 1), g("giurato", 1, 2740, 1268, 2), g("giurato", 4, 3830, 1268, 3), g("stambecco", 6, 4020, 1262, 4),
    sta(i, "orso", 1, 2940, 1290, { ritta: 1, fascia: 0, yaw: 0.4, testaPitch: -0.25 * su(2), bocca: grida(1), sorriso: 0.2 }, { scala: S, bocca: "" }),
    sta(i, "leonessa", 1, 3660, 1290, { yaw: -0.5, testaPitch: -0.3 * su(0), bocca: grida(0), collo: 0.6 }, { scala: S, bocca: "" }),
    g("capocava", 1, 2600, 1310, 5), g("riccio", 0, 2740, 1318, 6), g("riccio", 4, 3860, 1318, 7), g("capocava", 6, 4000, 1310, 8),
    zara(i, 3190, 1312, { yaw: 0.6, testaYaw: tra(0.8, 0.3, eco), testaPitch: -0.2, sorriso: 0.6, chiuso: 0.35 * su(3), coda: 0.5 }, { scala: S }),
    rocco(i, 3420, 1306, { yaw: -0.7, testaYaw: tra(-0.8, -0.3, eco), testaPitch: -0.12 * su(2), sorriso: 0.6, chiuso: 0.3 * su(4) }, { scala: S }),
  ];
}
function cose(i: Istante): Cosa[] {
  if (i.taglio.n) return [];
  const [x, y] = PIANO.nodo;
  const corda = rampa(i.t, 0.1, i.taglio.a - 0.35);
  // le zampe insieme: lei annoda, e intanto lui tiene fermo il quadro
  const a = i.t * 3.1;
  const tira = liscio(rampa(corda, 0.8, 1));
  return [
    { tipo: "fascia", piano: "davanti", dati: { x: PIANO.fascia[0], y: PIANO.fascia[1], posa: 1 } },
    { tipo: "nodo_vecchio", piano: "davanti", dati: { x, y, s: 1.3, sciolto: 0.15 * (1 - corda), corda } },
    { tipo: "zampa", piano: "davanti", dati: { x: x - 118 + 14 * Math.cos(a) * (1 - tira) - 26 * tira, y: y + 66 + 10 * Math.sin(a) * (1 - tira), angolo: 0.55, preme: 0.5 + 0.4 * tira, scala: 0.72 } },
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s24"),
    luogo: "pietre_incise_lastra",
    mondoDa: 512,
    tagli: [{ fino: 5.27, primoPiano: true }, { fino: 99, primoPiano: false, luogo: "pietre_incise", sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2600, 1310, 1.75], a: [2610, 1310, 2.05], morbida: true }, { da: [3300, 1010, 0.95], a: [3300, 900, 0.62], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.25 }),
    attori,
    cose,
  },
  { vita: 0.6 },
));
