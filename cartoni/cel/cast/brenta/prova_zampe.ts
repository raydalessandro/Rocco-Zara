// Le zampe di Brénta da vicino: pesano la corda, danno uno strappo, annodano il capo di rete.
//   npm run cartone:cel -- --prova cartoni/cel/cast/brenta/prova_zampe.ts --foglio 15
import type { Cosa, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { type DatiZampeBrenta, strappo } from "../../inserti/zampe_brenta";

const C = { x: 1500, y: 860 };
export const prova: Prova = {
  durata: 10,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 3, fuoco: "figure", primoPiano: false }, { fino: 6, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: () => ({ x: C.x, y: C.y + 20, z: 1.5 }),
    luce: () => LUCI.giorno,
    attori: () => [],
    cose(i): Cosa[] {
      const { t } = i;
      const n = i.taglio.n;
      const zampe: DatiZampeBrenta = n === 0 ? { x: C.x, y: C.y, gesto: "pesa", u: t / 3 } : n === 1 ? { x: C.x, y: C.y, gesto: "strappa", u: (t - 3) / 3 } : { x: C.x, y: C.y, gesto: "annoda", u: (t - 6) / 4 };
      const pietra: Cosa = { tipo: "pietra", piano: "dietro", dati: { x: C.x, y: C.y } };
      return n < 2 ? [pietra, { tipo: "corda", dati: { x: C.x - 60, y: C.y - 5 * strappo(zampe.u) } }, { tipo: "zampe_brenta", dati: zampe }] : [pietra, { tipo: "zampe_brenta", dati: zampe }];
    },
  },
};
