// Gli oggetti da vicino di ep04: il nodo che si stringe, il nodino vecchio, la custodia che si apre.
//   npm run cartone:cel -- --prova cartoni/cel/prove/oggetti_ep04.ts --foglio 12
import { CAPI } from "../inserti/primo_nodo";
import type { Cosa, Istante, Prova } from "../motore/contratti";
import { LUCI } from "../motore/luci";
import { rampa } from "../motore/numeri";

const C = { x: 1500, y: 860 };
function cose({ q: t, taglio }: Istante): Cosa[] {
  const pietra: Cosa = { tipo: "pietra", piano: "dietro", dati: { ...C, acqua: 1, bagnata: 0.5 } };
  if (taglio.n === 0) {
    const s = rampa(t, 0.6, 3.2);
    const [a, b] = CAPI(s);
    const P = { x: C.x, y: C.y + 170 };
    return [pietra, { tipo: "primo_nodo", dati: { ...P, stretta: s } }, { tipo: "zampa", dati: { x: P.x + a[0], y: P.y + a[1] + 22, angolo: 0.75, preme: 0.5, scala: 0.8 } }, { tipo: "zampa", dati: { x: P.x + b[0], y: P.y + b[1] + 22, angolo: -0.75, preme: 0.5, scala: 0.8 } }];
  }
  if (taglio.n === 1) return [pietra, { tipo: "nodino", dati: { x: C.x + 520, y: C.y + 385, scala: 1.1 } }];
  return [pietra, { tipo: "custodia", dati: { ...C, y: C.y + 100, apre: rampa(t, 6.4, 7.8), alto: taglio.n === 2 ? 0.34 : 0.62, scala: 1.5 } }];
}

export const prova: Prova = {
  durata: 10,
  regia: {
    luogo: "soglia",
    tagli: [4, 6, 8, 10].map((fino) => ({ fino, fuoco: "figure" as const, primoPiano: false })),
    camera: ({ taglio: { n } }) => (n === 0 ? { x: C.x, y: C.y + 170, z: 1.5 } : n === 1 ? { x: C.x + 480, y: C.y + 340, z: 1.9 } : { x: C.x, y: C.y, z: 1.3 }),
    luce: () => LUCI.albaLavata,
    attori: () => [],
    cose,
  },
};
