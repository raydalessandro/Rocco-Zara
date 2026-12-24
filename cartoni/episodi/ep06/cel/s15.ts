// s15 · Il silenzio dei mercati (p.9): la scaglia tra le foglie, da vicino; poi i musi che si sporgono, uno dopo l'altro, dai bordi.
import { PIAZZA } from "../../../cel/luoghi/orlo_mercato";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, capriolo, detta, luceDi, muto, riccio, sacco, tasso } from "./comune";

const X = PIAZZA.x;
const Y = PIAZZA.y + 70;
function attori(i: Istante): Attore[] {
  const { t } = i;
  const parla = detta(i, "Questa non");
  const giura = detta(i, "Questa è");
  const entra = (q: number) => rampa(t, q, q + 1.1);
  const [a, b, c] = [entra(4.9), entra(6), entra(7.2)];
  const su = rampa(t, giura.da - 0.5, giura.da + 0.1);
  return [
    // chi parla sta in mezzo, dietro alla sacca; gli altri arrivano dai bordi
    capriolo(i, X - 30, Y - 90, { seme: 2, yaw: 0.35, testaYaw: lerp(0.15, 0.5, su), testaPitch: lerp(0.42, 0.02, su) - 0.1 * rampa(t, parla.da, parla.da + 0.4), collo: lerp(-0.45, 0.1, su), sorpresa: 0.25 }),
    muto(i, X - 620 + 170 * a, Y - 30, { seme: 1, yaw: 1.05, testaYaw: 0.95, testaPitch: 0.35, collo: -0.3 * a, sorpresa: 0.4, passo: 0.6 * a, ampiezza: 1 - a }),
    tasso(i, X + 640 - 190 * b, Y - 10, { ritta: 1, yaw: -0.9, testaYaw: -0.85, testaPitch: 0.3, sorpresa: 0.4 }),
    riccio(i, X - 330 + 90 * c, Y + 30, { seme: 3, yaw: 0.9, testaYaw: 0.9, testaPitch: 0.15, sorpresa: 0.5 }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s15"),
    cielo: 3,
    mondoDa: 300,
    peso: true,
    terreno: true,
    tagli: [{ fino: 4.6, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [X, 1290, 2.2], a: [X, 1295, 2.7], morbida: true }, { da: [X, 1100, 1.05], a: [X, 1110, 1.2], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.35 }),
    attori: (i) => (i.taglio.n === 0 ? [] : attori(i)),
    cose: (i): Cosa[] => {
      const u = i.t - alla(i, "la scaglia") + 0.2;
      return i.taglio.n === 0
        ? [{ tipo: "scaglia", piano: "davanti", dati: { x: X, y: 1290, scala: 1, lampo: rampa(u, 0, 1.1) } }]
        : [sacco(X, Y, { scala: 0.8, aperto: 1, dentro: "scaglia" })];
    },
  },
  {},
);
