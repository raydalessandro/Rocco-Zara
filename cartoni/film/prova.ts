// Il foglio dei colori del film: un secondo per blocco, col suo luogo e la sua luce (a metà strada, se cambia).
//   npm run cartone:cel -- --prova cartoni/film/prova.ts --foglio 110 --larghezza 480      (EP=ep06 per un episodio solo)
import type { Attore, Istante, Prova } from "../cel/motore/contratti";
import { mescolaLuce } from "../cel/motore/luci";
import { BLOCCHI } from "./colori";

const E = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const scelti = BLOCCHI.filter((b) => !E.EP || b.ep === E.EP);
const qui = (i: Istante) => scelti[i.taglio.n];
const attori = (): Attore[] => [
  { chi: "rocco", x: 3300, y: 1370, posa: { yaw: -0.85, testaYaw: -0.72 } },
  { chi: "zara", x: 2720, y: 1350, posa: { yaw: 0.66, testaYaw: 0.6 } },
];

export const prova: Prova = {
  durata: scelti.length,
  regia: {
    luogo: scelti[0].luogo,
    tagli: scelti.map((b, n) => ({ fino: n === scelti.length - 1 ? 999 : n + 1, luogo: b.luogo, fondale: b.fondale })),
    camera: () => ({ x: 2900, y: 930, z: 0.64 }),
    luce: (i) => (qui(i).verso ? mescolaLuce(qui(i).luce, qui(i).verso!, 0.5) : qui(i).luce),
    attori,
  },
};
