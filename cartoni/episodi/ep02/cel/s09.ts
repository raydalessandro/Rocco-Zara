// s09 · Se la barca dice di sì (p.5): le zampe che annodano, poi chi le muove. Tòc tòc, e la barca risponde.
import { fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import type { PosaBrenta } from "../../../cel/cast/brenta";
import { RIPOSO, annoda, tocca, traMani } from "../../../cel/cast/lontra/gesti";
import { MOLO } from "../../../cel/luoghi/vespro_molo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { att, brentaSta, ciglia, frase, luceLago, ombraDi, ormeggio, quando, zaraSta } from "./vespro";

const X_ZARA = 2290;
const X_ROCCO = 2860;
/** Dove batte il palmo, dallo spazio di lei: il bordo dalla nostra parte. */
const BORDO: [number, number, number] = [52, -78, 44];

const barca = (i: Istante) => {
  // la barca dice di sì: un dondolio lungo, che si spegne
  const u = i.t - quando(i, "La barca disse");
  return ormeggio(i, { onda: 0.45 + 1.5 * rampa(u, -0.1, 0.5) * (1 - rampa(u, 0.9, 3)) });
};

function lei(i: Istante): PosaBrenta {
  const { t } = i;
  const [chiama, cuore, colpi] = [frase(i, "La chiamavano"), frase(i, "Al cuore"), frase(i, "Due colpetti")];
  const E = brentaSta(i, [3.1, 6.4, 9.9, 14.9, 21.9]);
  // annoda senza guardare; alza il muso quando le si dice il nome; posa la rete quando le chiedono del cuore
  const posa = rampa(t, cuore.a - 0.9, cuore.a + 0.1);
  const alza = rampa(t, chiama.da - 2.6, chiama.da - 1.4);
  const batte = rampa(t, colpi.da - 0.7, colpi.da - 0.2);
  const ascolta = rampa(t, colpi.da + 0.9, colpi.da + 1.6) * (1 - rampa(t, quando(i, "La barca disse") + 0.1, quando(i, "La barca disse") + 0.7));
  const si = rampa(t, quando(i, "La barca disse") + 0.4, quando(i, "La barca disse") + 1.1);
  const lavoro = annoda(t);
  const mani = traMani(traMani(lavoro.mani!, RIPOSO, posa), [RIPOSO[0], tocca(t, colpi.da + 0.25, BORDO)], batte);
  return {
    ...E,
    yaw: lerp(0.45, 0.65, posa),
    testaYaw: lerp(lerp(0.2, 0.75, alza), 0.45, ascolta),
    testaPitch: lerp(lerp(0.2, -0.08, alza), 0.22, ascolta) - 0.1 * si,
    testaRoll: E.testaRoll! + 0.3 * ascolta,
    gx: 0.35 * alza * (1 - ascolta),
    gy: lerp(0.5, -0.15, alza) + 0.5 * ascolta,
    rete: 1 - rampa(posa, 0.3, 0.6),
    mani,
    china: 0.16 * batte * (1 - si * 0.6),
    orecchie: [E.orecchie[0], E.orecchie[1] - 0.2 * ascolta],
    chiuso: Math.max(E.chiuso, 0.45 * ascolta),
    sorriso: 0.35 + 0.35 * si,
    felice: 0.5 * si,
  };
}

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_molo",
    fondale: fondaleFilm("ep02", "s09"),
    peso: true,
    inerzia: true,
    cielo: 2,
    tagli: [
      { fino: 8.0, fuoco: "figure", primoPiano: false },
      { fino: 10.55, primoPiano: false },
      { fino: 14.9, fuoco: "figure", primoPiano: false },
      { fino: 20.4, fuoco: "figure", primoPiano: false },
      { fino: 99, primoPiano: false },
    ],
    camera(i) {
      const p = ormeggio(i, { onda: 0 }).poppa;
      return respiro(
        perTaglio(i, [
          { da: [p.x + 10, p.y - 165, 2.9], a: [p.x + 30, p.y - 290, 1.9], morbida: true },
          { da: [2160, 930, 0.72], a: [2180, 935, 0.76] },
          { da: [p.x + 330, p.y - 290, 1.35], a: [p.x + 320, p.y - 295, 1.45] },
          { da: [p.x + 40, p.y - 210, 1.95], a: [p.x + 40, p.y - 230, 2.15], morbida: true },
          { da: [1900, 950, 0.8], a: [1880, 940, 0.72], morbida: true },
        ]),
        i.mondo,
      );
    },
    luce: (i) => luceLago(i, "s09"),
    meteo: () => ({ vento: 0.2, nebbia: 0.2, luccichii: 0.35 }),
    attori(i) {
      const b = barca(i);
      const E = zaraSta(i, [2.4, 9.6, 18.8, 22.9]);
      const f = fermo(i.mondo, -0.9);
      const chiede = rampa(i.t, 8.2, 9);
      const soli = i.taglio.n === 0 || i.taglio.n === 3;
      if (soli) return [att("brenta", b.poppa, lei(i))];
      return [
        att("rocco", { x: X_ROCCO, y: MOLO.y - 8 }, { ...f, testaYaw: -0.85, testaPitch: 0.16, gx: -0.4, gy: 0.4, sorriso: 0.15, chiuso: ciglia(i, "rocco", [8.8, 21.4]) }),
        att("brenta", b.poppa, lei(i)),
        att("zara", { x: X_ZARA, y: MOLO.y + 10 }, { ...E, inPiedi: 1, yaw: -0.95, testaYaw: -0.95, testaPitch: 0.02, gx: -0.4, gy: 0.05, collo: 0.2 * chiede, sorriso: 0.1 }),
      ];
    },
    cose: (i) => [barca(i).dietro, barca(i).davanti],
    ombre: () => [...ombraSotto(X_ROCCO, MOLO.y - 8, -0.9), ombraDi(X_ZARA, MOLO.y + 10, 215)],
  },
  {
    gesti: [
      { chi: "zara", gesto: "dubbio", su: "Se la barca dice", dopo: 0.6 },
      { chi: "rocco", gesto: "sollievo", su: "disse di sì", dopo: 0.4 },
    ],
  },
));
