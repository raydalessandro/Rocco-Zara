// s28 · Il primo nodo (p.18): la corda gira attorno alla scaglia. Le zampe di Zara, ferme. Poi si chiude, nel silenzio.
import { CAPI } from "../../../cel/inserti/primo_nodo";
import { camTra } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { rampa } from "../../../cel/motore/numeri";
import { scena } from "./comune";

const { durata, b } = scena("s28");
const C = { x: 1500, y: 860 };
const P = { x: C.x, y: C.y + 170 };
/** Il nodo si chiude dopo l'ultima parola: l'ultimo suono è la corda. */
export const CHIUDE = b[0].a + 0.5;
const stretta = (t: number) => 0.62 * rampa(t, b[0].da + 0.4, b[0].a - 1.2) + 0.38 * rampa(t, CHIUDE, CHIUDE + 0.7);

export const regia: Regia = {
  luogo: "coppelle",
  fondale: "albaLavata",
  tagli: [{ fino: 99, fuoco: "figure", primoPiano: false }],
  camera: (i) => camTra([P.x, P.y - 10, 1.25], [P.x, P.y, 1.75], i.t / durata, true),
  luce: () => LUCI.albaLavata,
  attori: () => [],
  cose(i) {
    const s = stretta(i.q);
    const [a, d] = CAPI(s);
    const preme = 0.4 + 0.5 * rampa(i.q, CHIUDE, CHIUDE + 0.5);
    return [
      { tipo: "pietra", piano: "dietro", dati: { ...C, acqua: 1, bagnata: 1 } },
      { tipo: "primo_nodo", dati: { ...P, stretta: s } },
      { tipo: "zampa", dati: { x: P.x + a[0], y: P.y + a[1] + 22, angolo: 0.75, preme, scala: 0.8, bagnata: 0.3 } },
      { tipo: "zampa", dati: { x: P.x + d[0], y: P.y + d[1] + 22, angolo: -0.75, preme, scala: 0.8, bagnata: 0.3 } },
    ];
  },
};
