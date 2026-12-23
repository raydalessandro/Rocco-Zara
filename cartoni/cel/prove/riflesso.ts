// Il riflesso nell'acqua: capovolto sotto il pelo dell'acqua, e poi visto dall'alto da chi ci si
// specchia, sempre meno incerto. Una goccia lo rompe a metà.
//   npm run cartone:cel -- --prova cartoni/cel/prove/riflesso.ts --foglio 12
import type { Prova } from "../motore/contratti";
import { LUCI } from "../motore/luci";
import { lerp, rampa } from "../motore/numeri";

export const prova: Prova = {
  durata: 12,
  regia: {
    luogo: "soglia_riva",
    tagli: [{ fino: 4 }, { fino: 99 }],
    camera: (i) => (i.taglio.n ? { x: 640, y: 960, z: 1.3 } : { x: 760, y: 800, z: 1 }),
    luce: () => LUCI.giorno,
    attori(i) {
      const posa = { yaw: 0.6, testaYaw: 0.5, resp: Math.sin(i.t * 2.3) };
      if (i.taglio.n === 0) return [{ chi: "zara", x: 700, y: 760, posa, riflesso: { y: 775, sfuma: lerp(1, 0, i.taglio.u) } }];
      const rotto = rampa(i.t, 7, 7.3) * (1 - rampa(i.t, 7.6, 9.5));
      return [{ chi: "zara", x: 640, y: 1130, posa: { ...posa, yaw: 0.2, testaYaw: 0.1 }, riflesso: { sfuma: lerp(lerp(0.8, 0.3, i.taglio.u), 1, rotto), onda: lerp(0.2, 1, rotto), solo: true } }];
    },
  },
};
