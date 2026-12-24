// s05 · La tana degli Ospiti (p.3): si fa buio attorno alla tana; poi, da vicino, la zampa va da sola sull'involto.
import { FUORI, TANA } from "../../../cel/luoghi/vespro_tana";
import { dorme, fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Istante, Regia } from "../../../cel/motore/contratti";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { att, ciglia, dormeZara, ombraDi, quando } from "./vespro";

const buio = (i: Istante) => rampa(i.t, 0.8, 6.6);
/** Rocco la guarda addormentarsi, e intanto gli scendono le palpebre. */
const lui = (i: Istante) => {
  const g = rampa(i.t, 4.6, 6.8);
  const [a, b] = [fermo(i.mondo, 0.85), { ...dorme(i.mondo, 0.85), fiato: 0 }];
  return { ...a, testaYaw: 0.72, testaPitch: lerp(0.2, 0.4, g), gx: 0.4, gy: 0.5, sorriso: 0.2, chiuso: Math.max(ciglia(i, "rocco", [2.2, 3.9]), 0.72 * g), orecchie: [lerp(a.orecchie[0], b.orecchie![0], 0.6 * g), lerp(a.orecchie[1], b.orecchie![1], 0.6 * g)] as [number, number] };
};

export const regia: Regia = popola(recita(
  {
    luogo: "vespro_tana",
    fondale: fondaleFilm("ep02", "s05"),
    peso: true,
    inerzia: true,
    tagli: [{ fino: 6.1, primoPiano: false }, { fino: 99, fuoco: "terra", primoPiano: false, sfuma: 1.2 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [2080, 890, 0.64], a: [2260, 930, 0.74], morbida: true }, { da: [2690, 1130, 1.9], a: [2670, 1150, 2.15], morbida: true }]), i.mondo),
    luce: (i) => mescolaLuce(LUCI.tramonto, luceFilm("ep02", "s05"), 0.35 + 0.65 * buio(i)),
    // un velo caldo che se ne va: il fondale è già quello della notte
    velo: (i) => (i.taglio.n === 0 ? { colore: "#f0a060", forza: 0.1 * (1 - buio(i)) } : null),
    meteo: () => ({ vento: 0.12, nebbia: 0.25 }),
    attori(i) {
      const va = rampa(i.t, quando(i, "con la zampa") - 0.3, quando(i, "sopra") + 0.5);
      return [att("rocco", { x: FUORI.x, y: 1260 }, lui(i)), att("zara", { x: TANA.bocca.x, y: 1252 }, dormeZara(i, va))];
    },
    ombre: () => [...ombraSotto(FUORI.x, 1260, 0.85), ombraDi(TANA.bocca.x, 1252, 240)],
  },
  {
    gesti: [
      { chi: "rocco", gesto: "tenerezza", su: "raggomitolata", dopo: 0.2 },
    ],
  },
// il fumo nei boschi no: di notte, accanto al muso di Rocco, pare il suo fiato
), { quanto: 0.3, senza: ["fumo"] });
