// Tutte le luci, due secondi l'una: mezzo passaggio e mezza ferma. Per tarare LUCI e i fondali.
//   npm run cartone:cel -- --prova cartoni/cel/prove/luci.ts --foglio 12
import type { NomeLuce, Prova } from "../motore/contratti";
import { LUCI, mescolaLuce } from "../motore/luci";
import { rampa } from "../motore/numeri";

const GIRO: NomeLuce[] = ["albaFredda", "giorno", "tardoPomeriggio", "tramonto", "notteTempesta", "albaLavata", "notteLuna"];

export const prova: Prova = {
  durata: GIRO.length * 2,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: 99 }],
    camera: () => ({ x: 1470, y: 820, z: 0.86 }),
    luce(i) {
      const n = Math.min(GIRO.length - 1, Math.floor(i.t / 2));
      return mescolaLuce(LUCI[GIRO[Math.max(0, n - 1)]], LUCI[GIRO[n]], rampa(i.t, n * 2, n * 2 + 1));
    },
    attori: (i) => [
      { chi: "zara", x: 1130, y: 1190, posa: { yaw: 0.66, testaYaw: 0.6, resp: Math.sin(i.t * 2.3) } },
      { chi: "rocco", x: 1800, y: 1190, posa: { yaw: -0.85, testaYaw: -0.75, resp: Math.sin(i.t * 1.9) } },
    ],
    ombre: () => [
      { x: 1130, y: 1202, a: 230, b: 34, forza: 0.6 },
      { x: 1800, y: 1206, a: 420, b: 52, forza: 0.6 },
    ],
  },
};
