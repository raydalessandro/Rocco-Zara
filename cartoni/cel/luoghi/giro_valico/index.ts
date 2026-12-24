// Il cerchio di neve del valico (ep12 s05-s08), in volume: la pittura è in mondo.ts, il motore in set/mondo.ts. La versione a strati è valico.
import type { Luogo } from "../../motore/contratti";
export const luogo: Luogo = {
  id: "giro_valico",
  misura: { w: 1920, h: 1080, cx: 960, cy: 540, z0: 1, zMin: 0.1 },
  terra: () => 540,
  strati: [],
};
