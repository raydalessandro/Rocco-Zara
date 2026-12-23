// Dove gli arti nascono dal corpo, da vicino: un personaggio al secondo, da quattro lati.
//   npm run cartone:cel -- --prova cartoni/cel/cast/brenta/prova_attacchi.ts --foglio 18
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";

const Y = 1190;
/** chi, quanto è alto a schermo a grandezza sua, e la posa oltre al giro */
const CHI: readonly [string, number, object?][] = [
  ["brenta", 480], ["brenta", 480, { mani: [[-15, -112, 50], [40, -190, 40]] }], ["brenta", 300, { ritta: 0 }],
  ["orso", 800], ["orso", 600, { ritta: 0 }], ["tasso", 380], ["capocava", 420], ["riccio", 260], ["sorcio", 260], ["fagotto", 300],
  ["marmotta", 300], ["mastino", 700, { ritta: 1 }], ["mastino", 700], ["lince", 500], ["cervara", 560, { inPiedi: 1 }], ["leonessa", 700], ["toraki", 700], ["rana", 110],
  ["camoscio", 520], ["stambecco", 560], ["montanaro", 620], ["giurato", 520], ["mulo", 700], ["bue", 760], ["mercante", 1100], ["custode", 520], ["ratto", 240], ["zara", 480], ["artiglio", 500], ["gracchio", 220],
];
export const prova: Prova = {
  durata: CHI.length,
  regia: {
    luogo: "soglia",
    tagli: CHI.map((_, i) => ({ fino: i + 1, fuoco: "figure" as const, primoPiano: false })),
    camera: (i) => {
      const h = CHI[i.taglio.n][1];
      return { x: 1200, y: Y - h * 0.48, z: Math.min(2.6, 860 / h) };
    },
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const [chi, h, posa] = CHI[i.taglio.n];
      return [-0.9, 0.12, 0.6, 1.3].map((yaw, k) => ({ chi, x: 1200 + (k - 1.5) * h * 0.52, y: Y, posa: { yaw, testaYaw: yaw * 0.6, ...posa } as Attore["posa"] }));
    },
  },
};
