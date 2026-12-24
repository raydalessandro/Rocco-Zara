// s23 sul set · Si somigliano (p.18): la corda di Toraki accanto ai segni, dipinta com'era. Poi lui guarda lei, visto da
// sopra la sua spalla, a camera ferma: «Dove va, il resto?»
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import { ATTESA } from "../attese";
import { attori as aStrati, regia as dipinta } from "../cel/s23";
import { DUE, rocco, sulSet, zara } from "./comune";

const A = ATTESA.s23;
function attori(i: Istante): Attore[] {
  if (!i.taglio.n) return [];
  // le battute della regia a strati contano da dopo l'attesa
  const q = { ...i, t: i.t - A, battute: i.battute.map((b) => ({ ...b, da: b.da - A, a: b.a - A })) };
  const [lui, lei] = aStrati(q);
  return [zara(lei.posa as PosaZara), rocco(lui.posa as PosaRocco)];
}
const LUI = DUE.spalla("quiete", 1, { testa: 0.42, stringe: 1, fuori: 58, sopra: 40, alto: 0.43, posto: 0.57 }).a(0);
const set = sulSet("s23", { mondoDa: 350, tagli: dipinta.tagli, obiettivo: () => LUI, sfoca: () => 2.5, attori }, [
  { chi: "zara", gesto: "allerta", su: "il resto", dopo: 0.3, forza: 0.6 },
]);
export const regia: Regia = {
  ...set,
  tagli: dipinta.tagli.map((t, n) => (n ? set.tagli[n] : { ...t, luogo: dipinta.luogo })),
  camera: (i) => (i.taglio.n ? set : dipinta).camera(i),
  luce: (i) => (i.taglio.n ? set : dipinta).luce!(i),
  attori: (i) => (i.taglio.n ? set.attori(i) : []),
  cose: (i) => (i.taglio.n ? set : dipinta).cose!(i),
};
