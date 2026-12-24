// Il prato della prova a 360 gradi. Non ha strati piatti: terreno, orizzonte ed erba li dipingono, dal punto di vista
// della camera, gli inserti giro_dietro e giro_davanti (pittura in mondo.ts). Vedi prove/giro/.
import type { Luogo } from "../../motore/contratti";

export const luogo: Luogo = {
  id: "giro_prova",
  misura: { w: 1920, h: 1080, cx: 960, cy: 540, z0: 1, zMin: 0.1 },
  terra: () => 540,
  strati: [],
};
