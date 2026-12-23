// s16 · Tec, tec, tec (p.12): il molo buio. Il telo si muove appena. Zara si ferma, ascolta, va. Noi restiamo sulla barca.
import { barca } from "../../../cel/inserti/barca/bordo";
import { MOLO } from "../../../cel/luoghi/rivalba_molo";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { TAU, lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { alPasso, quando, soloSotto, va, zara } from "./comune";

/** Sotto il telo si lavora a scatti: tec, tec-tec. */
const lavora = (t: number) => {
  if (t < 0) return 0;
  const u = t % 2.3;
  return Math.max(Math.exp(-7 * u), u > 0.5 ? Math.exp(-7 * (u - 0.5)) : 0, u > 0.78 ? Math.exp(-7 * (u - 0.78)) : 0);
};
const nave = (i: Istante) => barca({ x: MOLO.barca, y: MOLO.acqua, t: i.mondo, telo: 1, muove: 0.15 + 0.6 * lavora(i.t - 2.4) });
function attori(i: Istante): Attore[] {
  const { t } = i;
  const [senti, , passo] = i.battute;
  if (i.taglio.n === 1) return [];
  if (i.taglio.n === 0) {
    const m = va(t, -1, 4.6, -560);
    const s = quando(senti, "risentì");
    const ode = rampa(t, s, s + 0.5);
    return [zara(i, 2700 + m.d, MOLO.y, { ...alPasso(m, -1.15), testaYaw: lerp(-1, -1.25, ode), testaPitch: 0.05 * ode, pup: 0.62, orecchie: [-0.05 * ode, -0.05 * ode - 0.15 * Math.max(0, Math.sin(t * 5)) * ode] })];
  }
  // riparte: ha altro per la testa
  const p = passo.da + 0.5;
  const m = va(t, p + 0.45, 6, 1300);
  const g = rampa(t, p, p + 0.7);
  const yaw = lerp(-1.15, 1.15, g);
  // si gira coi passi, non sulle zampe ferme
  const cammina = alPasso(m, 1.15);
  return [zara(i, 2140 + m.d, MOLO.y, { ...cammina, passo: cammina.passo + TAU * g, ampiezza: Math.max(cammina.ampiezza, 0.7 * Math.sin(Math.PI * g)), yaw, testaYaw: lerp(-1.25, 1, rampa(t, p - 0.2, p + 0.4)), pup: 0.62 })];
}
export const regia: Regia = recita(
  {
    luogo: "rivalba_molo",
    fondale: fondaleFilm("ep03", "s16"),
    mondoDa: 560,
    tagli: [{ fino: 8, primoPiano: false }, { fino: 14.6, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) =>
      respiro(
        perTaglio(i, [
          { da: [2000, 860, 0.66], a: [1760, 880, 0.74], morbida: true },
          { da: [1180, 1080, 1.1], a: [1240, 1140, 1.55], morbida: true },
          { da: [1660, 900, 0.72], a: [1560, 920, 0.76], morbida: true },
        ]),
        i.mondo,
      ),
    luce: (i) => soloSotto(luceFilm("ep03", "s16", i.t / i.durata)),
    peso: true,
    terreno: true,
    inerzia: true,
    meteo: () => ({ vento: 0.08, nebbia: 0.2 }),
    attori,
    cose: (i) => [nave(i).dietro, nave(i).davanti],
  },
);
