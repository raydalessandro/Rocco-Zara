// Quello che sanno fare gli uccelli dritti: Artiglio e i gracchi. Tutto facoltativo, e tutto numeri.
import type { PosaBase } from "../../motore/contratti";

export interface PosaUccello extends PosaBase {
  /** 0 posato, il petto alto … 1 disteso, in volo */
  busto?: number;
  /** 0 raccolte … 1 distese. Artiglio da fermo le tiene a 0.3: mai chiuse del tutto */
  ali?: number;
  /** −1 giù … 1 su: `battito(fase)` di cecca/ali.ts, o fermo a 0.2 per planare */
  colpo?: number;
  /** 0 le zampe a terra … 1 raccolte sotto la coda */
  raccolte?: number;
  /** quanto si acquatta prima di partire, 0…1 */
  giu?: number;
  /** in volo: − il becco in su, + in giù (radianti) */
  punta?: number;
  /** in volo: si inclina di lato (radianti) */
  rollio?: number;
  /** 0 la coda stretta … 1 a ventaglio */
  ventaglio?: number;
  /** gli artigli che si stringono sul palo, 0…1 */
  stringe?: number;
  rabbia?: number;
  sorpresa?: number;
  triste?: number;
}

/** Un giro in tondo, visto da sotto: dove, e la posa. `fase` in giri. */
export function inTondo(fase: number, raggio: number, schiaccia = 0.3): { x: number; y: number; posa: PosaUccello } {
  const a = fase * Math.PI * 2;
  return { x: Math.cos(a) * raggio, y: Math.sin(a) * raggio * schiaccia, posa: { busto: 1, ali: 1, raccolte: 1, colpo: 0.15 + 0.1 * Math.sin(a * 3), yaw: Math.atan2(-Math.sin(a), Math.cos(a)), rollio: -0.35, ventaglio: 0.6 } };
}
