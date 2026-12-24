import { dipingiCielo } from "../../../../../cartoni/cel/attrezzi/mondo/cieli";
import type { Luogo } from "../../../../../cartoni/cel/motore/contratti";
import { contesto, tela } from "../../../../../cartoni/cel/motore/inchiostro";

const W = 3000;
const H = 1700;
const tinta = (colore: string, y: number) => () => {
  const k = tela(W, H);
  const c = contesto(k);
  c.fillStyle = colore;
  c.fillRect(0, y, W, H - y);
  return k;
};

export const luogo: Luogo = {
  id: "cortile",
  misura: { w: W, h: H, cx: 1500, cy: 860, z0: 0.66, zMin: 0.645 },
  terra: () => 1190,
  suolo: { tipo: "erba" },
  strati: [
    { id: "cielo", p: 0.1, dipingi: (luce) => dipingiCielo(luce, { w: W, h: H, or: 1140 }) },
    { id: "prato", p: 1, dipingi: tinta("#8aa857", 1140) },
  ],
};
