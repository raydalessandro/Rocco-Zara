// I punti di Rocco che le sonde tengono d'occhio: la punta del corno e le zampe. Puro.
import type { Punti } from "../../motore/contratti";
import { appoggi } from "./appoggi";
import { SCALA, dove } from "./moto";
import type { PosaRocco } from "./posa";

export const punti: Punti<PosaRocco> = (posto, posa) => {
  const c = dove(posa, "corno", posto.s / SCALA, posto.t);
  return {
    corpo: { corno: [posto.x + c.x, posto.y + c.y] },
    zampe: Object.fromEntries(appoggi(posto, posa).filter((q) => q.zampa).map((q) => [q.zampa!, [q.x, q.y] as const])),
  };
};
