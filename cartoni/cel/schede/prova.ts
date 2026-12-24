// Le schede di tutti: un foglio per fotogramma, due pose da otto lati. L'ordine è FOGLI in index.ts.
//   npm run cartone:cel -- --prova cartoni/cel/schede/prova.ts            un video: un foglio ogni fotogramma
//   npm run cartone:cel -- --prova cartoni/cel/schede/prova.ts --fermo S  un foglio solo, S = numero / 24
import type { Attore, Prova } from "../motore/contratti";
import { LUCI } from "../motore/luci";
import { FOGLI, GIRI, SCHEDE } from "./index";

const FPS = 24;
const [X, Y] = [1200, 1190];
/** lo spazio di un personaggio accanto all'altro, e il foglio tutto in quadro */
/** chi è più alto del quadro si guarda rimpicciolito: la camera non può uscire dal luogo */
const riduce = (chi: string) => Math.min(1, 540 / SCHEDE[chi].alto);
const passo = (chi: string) => Math.max(SCHEDE[chi].lungo, SCHEDE[chi].alto * 0.7) * riduce(chi);
export const prova: Prova = {
  durata: FOGLI.length / FPS,
  regia: {
    luogo: "soglia",
    tagli: FOGLI.map((_, i) => ({ fino: (i + 1) / FPS, fuoco: "figure", primoPiano: false })),
    camera(i) {
      const { chi } = FOGLI[i.taglio.n];
      const h = SCHEDE[chi].alto * riduce(chi);
      return { x: X, y: Y - h * 1.05, z: Math.min(1920 / (passo(chi) * GIRI.length + SCHEDE[chi].lungo * riduce(chi) * 0.25), 1080 / (h * 2.5)) };
    },
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const { chi, pose } = FOGLI[i.taglio.n];
      const s = SCHEDE[chi];
      return pose.flatMap((nome, r) => GIRI.map((yaw, k) => ({ chi, x: X + (k - (GIRI.length - 1) / 2) * passo(chi), y: Y - (1 - r) * s.alto * riduce(chi) * 1.18, scala: riduce(chi), posa: { yaw, testaYaw: yaw, ...s.pose[nome] } as Attore["posa"] })));
    },
  },
};
