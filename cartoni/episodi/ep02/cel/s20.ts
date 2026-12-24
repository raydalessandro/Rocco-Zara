// s20 · La solitudine se ne va (p.12): i musi della riva, come se li ricorda; poi lei, vicinissima, e le orecchie che scendono.
import { ACQUA } from "../../../cel/luoghi/vespro_largo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Regia } from "../../../cel/motore/contratti";
import { mescolaLuce } from "../../../cel/motore/luci";
import { lerp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm } from "../../../film/colori";
import { FERMA, att, brentaSta, centro, equipaggio, inMezzo, linceSta, luceLago, ombraDi, quando, roccoFermo, zaraSta } from "./vespro";

/** Il ricordo è la riva di s03, sbiadita. */
const RICORDO = 2500;
const RIVA = 1270;
const MUSI = [1, 4, 2, 6, 3, 5].map((seme, k) => ({ x: RICORDO - 800 + k * 320, seme }));

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_largo",
    fondale: fondaleFilm("ep02", "s20"),
    peso: true,
    inerzia: true,
    cielo: 3,
    tagli: [
      { fino: 4.1, luogo: "vespro_riva", fondale: fondaleFilm("ep02", "s08"), fuoco: "figure", primoPiano: false },
      { fino: 6.8, primoPiano: false, sfuma: 1.4 },
      { fino: 10.6, fuoco: "figure", primoPiano: false },
      { fino: 99, fondale: fondaleFilm("ep02", "s21"), fuoco: "figure", primoPiano: false },
    ],
    camera(i) {
      const c = centro(FERMA);
      return respiro(
        perTaglio(i, [
          { da: [RICORDO - 260, RIVA - 290, 1.45], a: [RICORDO + 200, RIVA - 290, 1.55] },
          { da: [c.zara.x + 60, 940, 0.82], a: [c.zara.x + 60, 960, 0.9] },
          { da: [c.zara.x - 280, ACQUA - 300, 1.5], a: [c.zara.x - 260, ACQUA - 305, 1.62] },
          { da: [c.zara.x - 20, c.zara.y - 335, 1.9], a: [c.zara.x - 20, c.zara.y - 345, 2.5], morbida: true },
        ]),
        i.mondo,
      );
    },
    // la solitudine se ne va, e torna il colore
    luce: (i) => mescolaLuce(luceLago(i, "s20"), luceLago({ ...i, t: 0 }, "s21"), rampa(i.t, quando(i, "la solitudine"), quando(i, "se ne andò") + 1)),
    velo: (i) => (i.taglio.n === 0 ? { colore: "#f2e6cf", forza: 0.34 } : null),
    meteo: () => ({ vento: 0.05, nebbia: 0.25, luccichii: 0.2 }),
    attori(i): Attore[] {
      if (i.taglio.n === 0) return MUSI.map((m, k) => att("lince", { x: m.x, y: RIVA + (k % 2 ? 0 : 24) }, { ...linceSta(i, m.seme, [1.6 + k * 0.4]), inPiedi: k % 2, yaw: 0.3 * Math.sin(k * 2), testaYaw: ondeggia(i.t * 0.4, m.seme) * 0.15, gy: 0.2 }));
      const b = inMezzo(i);
      const Z = zaraSta(i, [6.1, 9.9, 14.6]);
      const va = quando(i, "se ne andò");
      const giu = rampa(i.t, va - 0.6, va + 1.4);
      const guarda = rampa(i.t, quando(i, "guardava cosa") - 0.4, quando(i, "guardava cosa") + 0.4);
      return equipaggio(b, {
        rocco: roccoFermo(i, [5.2, 11]),
        brenta: { ...brentaSta(i, [8.7]), yaw: 0.6, testaYaw: 0.65, testaPitch: 0.26 * guarda, gx: 0.35, gy: 0.6 * guarda, sorriso: 0.3 },
        zara: {
          ...Z,
          yaw: -0.4,
          testaYaw: lerp(-0.55, -0.35, giu),
          testaPitch: lerp(0.02, 0.14, giu),
          testaRoll: 0.09 * giu,
          gx: -0.35 * (1 - giu),
          gy: 0.35 * giu,
          posato: 1,
          involto: 0,
          // le orecchie dritte e tese; poi si abbassano piano, e gli occhi si fanno lucidi e quieti
          orecchie: [lerp(-0.05, 0.42, giu), lerp(-0.05, 0.42, giu)],
          pup: 0.46 + 0.16 * giu,
          chiuso: Math.max(Z.chiuso, 0.1 * giu),
          sorriso: lerp(-0.15, 0.5, giu),
          felice: 0.25 * giu,
        },
      });
    },
    cose: (i) => (i.taglio.n === 0 ? [] : [inMezzo(i).dietro, inMezzo(i).davanti]),
    ombre: (i) => (i.taglio.n === 0 ? MUSI.map((m, k) => ombraDi(m.x, RIVA + (k % 2 ? 0 : 24), 190)) : []),
  },
  {
    gesti: [
      { chi: "zara", gesto: "malinconia", su: "più sola", dopo: 0.2 },
      { chi: "zara", gesto: "sollievo", su: "se ne andò", dopo: 0.2 },
    ],
  },
), { quanto: 0.4 });
