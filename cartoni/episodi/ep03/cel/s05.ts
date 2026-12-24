// s05 · Tec (p.4): i tre passano e vanno. Noi restiamo sulla barca di Brénta, sul carico sotto il telo di canne: un colpetto
// solo, nel silenzio. Nessuno si volta.
import { cammina } from "../../../cel/cast/rocco/moto";
import { barca } from "../../../cel/inserti/barca/bordo";
import { MOLO } from "../../../cel/luoghi/rivalba_molo";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, cervara, rocco, soloSotto, va, zara } from "./comune";

const Y = MOLO.y;
/** Quando fa «tec»: poco dopo «venne un suono piccolo». */
const tec = (i: Istante) => i.battute[1].a + 1.2;
const nave = (i: Istante) => {
  const u = i.t - tec(i);
  return barca({ x: MOLO.barca, y: MOLO.acqua, t: i.mondo, telo: 1, muove: u > 0 ? Math.exp(-5 * u) * 0.9 : 0 });
};
function attori(i: Istante): Attore[] {
  if (i.taglio.n === 1) return [];
  const lontani = i.taglio.n === 2;
  const u = i.t - i.taglio.da;
  const x = lontani ? 380 : 330;
  const g = va(u, -2, 14, 1350);
  const r = cammina(u, { da: -2, durata: 14, passi: 16, yaw: 1.2 });
  return [
    rocco(i, 1620 + x + r.dx, Y, { ...r.posa, testaYaw: 1.05, testaPitch: 0.14 + (r.posa.testaPitch ?? 0), sorriso: 0.35 }),
    zara(i, 2400 + x + g.d, Y, { ...alPasso(g, 1.15), testaYaw: 0.9, sorriso: 0.15 }),
    cervara(i, 2830 + x + g.d, Y, { ...alPasso(g, 1.2), testaPitch: -0.06 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "rivalba_molo",
    fondale: fondaleFilm("ep03", "s05"),
    cielo: 2,
    mondoDa: 120,
    tagli: [{ fino: 6.5, primoPiano: false }, { fino: 20.3, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2720, 850, 0.72], a: [3130, 850, 0.72] },
          { da: [1080, 1000, 0.95], a: [1230, 1130, 1.45], morbida: true },
          { da: [2280, 900, 0.62], a: [2280, 900, 0.65] },
        ]),
        i.mondo,
      ),
    luce: (i) => soloSotto(luceFilm("ep03", "s05", i.t / i.durata)),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.2, nebbia: 0.12, luccichii: 0.45 }),
    attori,
    cose: (i) => [nave(i).dietro, nave(i).davanti],
  },
));
