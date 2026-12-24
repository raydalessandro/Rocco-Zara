// s17 · Quasi nessuna (p.10): prima Zara, poi Rocco, grandi uguali: lo sguardo passa il taglio. I due ladri, in fondo, si fermano ad
// ascoltare.
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, capriolo, cecca, detta, luceDi, quadro, rocco, sacco, sorcio, testa, zara } from "./comune";

const Y = 1420;
const Z = { x: 3900, y: Y };
const R = { x: 4790, y: Y + 10 };
const G = { x: 3420, y: Y - 30 };
function attori(i: Istante): Attore[] {
  const { t } = i;
  const conosce = detta(i, "La conosciamo");
  const laghi = detta(i, "È dei Laghi");
  const chiede = detta(i, "E voi");
  const perche = detta(i, "Perché no");
  const aRocco = rampa(t, conosce.a + 0.1, conosce.a + 0.6) * (1 - rampa(t, laghi.da - 0.1, laghi.da + 0.4)) + rampa(t, chiede.a, chiede.a + 0.5);
  const si = Math.sin(Math.PI * rampa(t, conosce.a + 0.3, conosce.a + 1.3));
  const scaglia = 1 - rampa(t, conosce.da - 0.5, conosce.da);
  return [
    // i due, piccoli in fondo: fermi, con le orecchie
    cecca(i, 4180, 1262, { yaw: 2.4, testaYaw: 1.2 }, { scala: 0.6 }),
    sorcio(i, 4290, 1266, { ritta: 1, yaw: 2.6, testaYaw: 1.1 }, { scala: 0.6 }),
    capriolo(i, G.x, G.y, { seme: 2, yaw: 0.75, testaYaw: 0.8, testaPitch: 0.12, collo: -0.1 }),
    // nel primo piano degli altri Rocco sta fuori dal quadro: un pezzo di muso senza occhi al bordo distrae
    rocco(i, R.x + (i.taglio.n === 1 || i.taglio.n === 2 ? 460 : 0), R.y, { testaYaw: -0.86, testaPitch: 0.24 + 0.12 * si, gx: -0.4, gy: 0.4, sorriso: lerp(0.08, 0.35, rampa(t, perche.da, perche.da + 0.5)) }),
    zara(i, Z.x, Z.y, { yaw: -0.5, testaYaw: lerp(-0.72, 0.7, aRocco), testaPitch: lerp(0.2 * scaglia - 0.1, -0.22, aRocco), gy: lerp(0.5 * scaglia, -0.3, aRocco), sorriso: 0.15 }),
  ];
}
const qz = quadro("intesa", [testa("zara", Z.x, Z.y)], { verso: -1 });
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s17"),
    cielo: 3,
    mondoDa: 350,
    peso: true,
    terreno: true,
    tagli: [{ fino: 6.4, primoPiano: false }, { fino: 8.5, primoPiano: false }, { fino: 12.8, primoPiano: false }, { fino: 15.8, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [4120, 1010, 0.92], a: [4120, 1010, 0.95], morbida: true }, qz, { da: [3700, 1130, 1.35], a: [3700, 1130, 1.4], morbida: true }, { da: [4000, 1010, 0.98], a: [4000, 1010, 0.98] }, quadro("intesa", [testa("rocco", R.x, R.y)], { verso: -1 })]), i.mondo),
    meteo: () => ({ vento: 0.3 }),
    attori,
    cose: (): Cosa[] => [sacco(3630, Y + 20, { scala: 0.72, aperto: 1, dentro: "scaglia" })],
  },
  { gesti: [{ chi: "zara", gesto: "capisce", su: "La conosciamo", dopo: -0.4, forza: 0.7 }, { chi: "rocco", gesto: "sollievo", su: "Perché no", dopo: 0.8 }] },
), { quanto: 0.5 });
