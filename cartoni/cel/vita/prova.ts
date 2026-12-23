// Pagina di prova della vita: un campo largo per ogni luogo abitato, uno dopo l'altro.
//   npx tsx cartoni/cel/gira.ts --prova cartoni/cel/vita/prova.ts --foglio 17
import { camTra, respiro } from "../motore/camera";
import type { Prova } from "../motore/contratti";
import { LUCI } from "../motore/luci";
import { popola } from ".";
import { DIMORE } from "./abitanti";

const LUOGHI = Object.entries(DIMORE);
const DURA = 6;

export const prova: Prova = {
  durata: LUOGHI.length * DURA,
  regia: popola({
    luogo: LUOGHI[0][0],
    tagli: LUOGHI.map(([luogo], n) => ({ fino: (n + 1) * DURA, luogo, primoPiano: false })),
    camera(i) {
      const { cx, cy } = LUOGHI[i.taglio.n][1];
      return respiro(camTra([cx - 60, cy, 0.66], [cx + 60, cy, 0.7], i.taglio.u), i.mondo);
    },
    luce: () => LUCI.giorno,
    attori: () => [],
  }),
};
