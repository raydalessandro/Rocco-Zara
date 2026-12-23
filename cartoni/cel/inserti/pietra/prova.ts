// Le macro, una dopo l'altra: la pietra fredda e la zampa, le conche piene, la corda che si srotola e la zampa che la legge, la corda accanto ai segni.
//   npm run cartone:cel -- --prova cartoni/cel/inserti/pietra/prova.ts --foglio 16
import { camTra } from "../../motore/camera";
import type { Cosa, Istante, Prova } from "../../motore/contratti";
import { LUCI, mescolaLuce } from "../../motore/luci";
import { clamp, lerp, liscio, rampa } from "../../motore/numeri";
import { NODI, puntoCorda } from "../corda";

const C = { x: 1500, y: 860 };
const CORDA = { x: C.x, y: C.y + 215 };
const T = [7, 12, 23, 27];

/** La zampa legge: si posa su un nodo, preme, si alza appena e passa al prossimo; poi scivola sul liscio. */
function legge(t: number): { x: number; y: number; alza: number; preme: number; nodo: number } {
  const passo = 0.72;
  const n = clamp(Math.floor(t / passo), 0, NODI.length - 1);
  const u = clamp(t / passo - n);
  if (t < passo * NODI.length) {
    const a = puntoCorda(NODI[Math.max(0, n - 1)]);
    const b = puntoCorda(NODI[n]);
    const k = liscio(clamp(u / 0.45));
    return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), alza: n ? Math.sin(k * Math.PI) * 0.2 : 1 - k, preme: rampa(u, 0.45, 0.65) * (1 - rampa(u, 0.88, 1)), nodo: n };
  }
  const s = liscio(clamp((t - passo * NODI.length) / 2.4));
  const p = puntoCorda(lerp(NODI[NODI.length - 1], 0.8, s));
  return { x: p[0], y: p[1], alza: 0.03, preme: 0.3, nodo: -1 };
}

function cose(i: Istante): Cosa[] {
  const t = i.q;
  const n = i.taglio.n;
  if (n === 0) return [
    { tipo: "pietra", piano: "dietro", dati: { ...C, brina: 0.85, vapore: 0.8 } },
    { tipo: "zampa", dati: { x: C.x - 430, y: C.y + 95, angolo: 0.55, alza: 1 - rampa(t, 3.2, 4.3), preme: rampa(t, 4.2, 4.7) * 0.8 + Math.sin(t * 2) * 0.05 } },
  ];
  if (n === 1) return [{ tipo: "pietra", piano: "dietro", dati: { ...C, acqua: 1, bagnata: 1, vapore: 0.5 } }];
  if (n === 2) {
    const u = t - T[1];
    const z = legge(u - 2.7);
    return [
      { tipo: "pietra", piano: "dietro", dati: { ...C, liscia: true } },
      { tipo: "corda", dati: { ...CORDA, srotolata: lerp(0.12, 1, 1 - (1 - clamp((u - 0.4) / 1.9)) ** 3), premuto: z.nodo, forza: z.preme } },
      ...(u > 2.3 ? [{ tipo: "zampa", dati: { x: CORDA.x + z.x - 8, y: CORDA.y + z.y + 34 + (1 - rampa(u, 2.3, 2.9)) * 500, angolo: 0.34, alza: z.alza, preme: z.preme, scala: 0.92 } }] : []),
    ];
  }
  return [{ tipo: "pietra", piano: "dietro", dati: { ...C } }, { tipo: "corda", dati: { ...CORDA, y: C.y + 130 } }];
}

export const prova: Prova = {
  durata: T[3],
  regia: {
    luogo: "soglia",
    tagli: T.map((fino) => ({ fino, fuoco: "figure" as const, primoPiano: false })),
    camera(i) {
      const { n, u } = i.taglio;
      if (n === 0) return camTra([C.x - 590, C.y + 340, 1.15], [C.x - 170, C.y + 30, 1.12], rampa(i.t, 0.6, 4), true);
      if (n === 1) return camTra([C.x + 60, C.y - 90, 1.5], [C.x + 140, C.y - 95, 1.9], u, true);
      if (n === 2) {
        const v = i.t - T[1];
        const p = camTra([CORDA.x - 20, CORDA.y - 60, 1.02], [CORDA.x - 420, CORDA.y, 1.5], rampa(v, 1.9, 3.4), true);
        return { ...p, x: p.x + 750 * rampa(v, 4, 11) };
      }
      return camTra([C.x - 120, C.y + 10, 1.35], [C.x - 60, C.y + 10, 1.55], u, true);
    },
    luce: (i) => (i.taglio.n === 0 ? mescolaLuce(LUCI.albaFredda, LUCI.giorno, 0.25 * i.taglio.u) : i.taglio.n === 1 ? LUCI.albaLavata : { ...LUCI.giorno, raggi: 0.4 }),
    attori: () => [],
    cose,
  },
};
