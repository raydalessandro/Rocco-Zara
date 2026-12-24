// Il campo della carovana di notte (ep09), in volume: la pittura è in mondo.ts, il motore in set/mondo.ts. La versione a strati è aperto_campo.
import type { Luogo } from "../../motore/contratti";
export const luogo: Luogo = {
  id: "giro_campo",
  misura: { w: 1920, h: 1080, cx: 960, cy: 540, z0: 1, zMin: 0.1 },
  terra: () => 540,
  strati: [],
};
