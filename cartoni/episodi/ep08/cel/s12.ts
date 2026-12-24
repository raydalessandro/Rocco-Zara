// s12 · Le Pietre Incise (p.11): dal ciglio, le schiene in basso; poi si apre finché le lastre arrivano ai bordi. La fila si
// ferma senza che nessuno lo dica.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { inTondo } from "../../../cel/cast/artiglio/posa";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione/index";
import { popola } from "../../../cel/vita";
import { FILM, da, rocco, sta, tra, va, zara } from "./comune";
import { fila } from "./fila";

function attori(i: Istante): Attore[] {
  if (i.taglio.n === 0) {
    // di spalle, sul ciglio: guardano tutto insieme
    const su = da(i, "le cose che non", -0.3, 1.2);
    return [
      sta(i, "leonessa", 1, 2480, 1420, { yaw: 2.85, testaYaw: tra(2.9, 2.5, su), testaPitch: -0.05, coda: 0.1 }, { bocca: "" }),
      zara(i, 3020, 1440, { yaw: 2.8, testaYaw: tra(2.8, 3.3, su), testaPitch: -0.08, coda: 0.15 }),
      rocco(i, 3560, 1440, { yaw: -2.85, testaYaw: -2.85 + 0.25 * su, testaPitch: 0.02, orecchie: [-0.1, -0.1] }),
    ];
  }
  const u = i.t - i.taglio.da;
  const m = va(u, -1.5, 4.6, 520);
  const g = inTondo(i.t * 0.07, 520, 0.12);
  return [
    sta(i, "gracchio", 1, 3500 + g.x, 330 + g.y, { ...g.posa }, { bocca: "", appoggia: false }),
    ...fila(i, 2650 + m.d, 0, { scala: 0.42, strada: m.d, vivo: m.vivo, terra: () => 1262, posa: (k) => ({ testaYaw: tra(1.1, 0.5 + 0.12 * (k % 3), Math.max(0, 1 - m.vivo)), testaPitch: k ? -0.06 : 0.12 }) }),
  ];
}
export const regia: Regia = popola(recita(
  {
    ...FILM("s12"),
    luogo: "pietre_incise",
    mondoDa: 310,
    tagli: [{ fino: 6.16, primoPiano: false }, { fino: 99, primoPiano: false, sfuma: 0.8 }],
    camera: (i) => respiro(perTaglio(i, [{ da: [3000, 960, 0.82], a: [3000, 900, 0.68], morbida: true }, { da: [2500, 930, 0.72], a: [3150, 900, 0.62], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.25 }),
    attori,
  },
  { vita: 0.7 },
));
