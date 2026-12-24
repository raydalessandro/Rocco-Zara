// Il foglio su cui si guardano i personaggi: carta liscia e una riga di terra. Non è di nessuna storia, così ogni film ha le sue schede.
import type { Luogo } from "../../../motore/contratti";
import { contesto, tela } from "../../../motore/inchiostro";

const [W, H, TERRA] = [5300, 3400, 2000];

export const luogo: Luogo = {
  id: "foglio",
  misura: { w: W, h: H, cx: W / 2, cy: 1700, z0: 0.4, zMin: 0.36 },
  terra: () => TERRA,
  strati: [
    {
      id: "carta",
      p: 1,
      dipingi() {
        const k = tela(W, H);
        const c = contesto(k);
        c.fillStyle = "#e9e2d0";
        c.fillRect(0, 0, W, H);
        c.fillStyle = "#cfd3b4";
        c.fillRect(0, TERRA - 40, W, H - TERRA + 40);
        return k;
      },
    },
  ],
};
