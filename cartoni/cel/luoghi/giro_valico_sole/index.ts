// Il cerchio di neve del valico col sole basso (ep12 s09-s14), in volume: la pittura è in giro_valico/mondo.ts, il motore in set/mondo.ts. La versione a strati è valico.
import type { Luogo } from "../../motore/contratti";
export const luogo: Luogo = {
  id: "giro_valico_sole",
  misura: { w: 1920, h: 1080, cx: 960, cy: 540, z0: 1, zMin: 0.1 },
  terra: () => 540,
  strati: [],
};
