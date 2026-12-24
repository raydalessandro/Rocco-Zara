// La conca in cima alla Soglia (ep01 s23-s24), in volume: la pittura è in mondo.ts, il motore in set/mondo.ts. La versione a strati è soglia_conca.
import type { Luogo } from "../../motore/contratti";
export const luogo: Luogo = {
  id: "giro_conca",
  misura: { w: 1920, h: 1080, cx: 960, cy: 540, z0: 1, zMin: 0.1 },
  terra: () => 540,
  strati: [],
};
