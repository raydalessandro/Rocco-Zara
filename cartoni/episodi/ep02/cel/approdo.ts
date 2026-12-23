// Quello che s24–s27 hanno in comune: l'approdo di sassi, la barca con la prua contro la lingua, i due a terra.
import { cammina, fermo, ombraSotto } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { Barca, Dove } from "../../../cel/inserti/barca/bordo";
import { ACQUA, luogo } from "../../../cel/luoghi/vespro_approdo";
import type { Istante, OmbraATerra } from "../../../cel/motore/contratti";
import { ciglia, inBarca, ombraDi } from "./vespro";

export { ACQUA, cammina };
export const terra = luogo.terra;
/** La barca accostata: la prua sfiora la punta della lingua. */
export const ACCOSTATA = 960;
export const accosto = (i: Istante, o: Partial<Dove> = {}): Barca => inBarca(i, { x: ACCOSTATA, y: ACQUA, fermo: 1, onda: 0.5, carico: 0.12, ...o });
/** Dove si fermano i due, scesi. */
export const QUI = { rocco: 2100, zara: 2560 } as const;
export const roccoA = (i: Istante, yaw: number, istanti: readonly number[] = []): PosaRocco & { orecchie: [number, number] } => ({ ...fermo(i.mondo, yaw), chiuso: ciglia(i, "rocco", istanti), bocca: i.bocca("rocco") });
export const ombreQui = (yaw: number, dr = 0, dz = 0): OmbraATerra[] => [...ombraSotto(QUI.rocco + dr, terra(QUI.rocco), yaw), ombraDi(QUI.zara + dz, terra(QUI.zara) + 20)];
