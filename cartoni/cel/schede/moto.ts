// Le stesse schede in movimento: ognuno gira su se stesso (riga sopra) e si muove (riga sotto), quattro per volta.
// Quello che salta o si stacca tra un disegno e l'altro nei fogli fermi non si vede.
//   npm run cartone:cel -- --prova cartoni/cel/schede/moto.ts
import type { Attore, Prova } from "../motore/contratti";
import { LUCI } from "../motore/luci";
import { SCHEDE } from "./index";

const [X, Y] = [1200, 1190];
const DURA = 3;
/** ognuno alto uguale nel quadro: qui si guarda come si muove, non quanto è grande */
const ALTO = 300;
const chi = Object.keys(SCHEDE);
const gruppi = Array.from({ length: Math.ceil(chi.length / 4) }, (_, n) => chi.slice(n * 4, n * 4 + 4));

/** Il suo modo di andare: il passo, il volo, la striscia; chi non ne ha gira soltanto. */
function moto(nome: string, t: number): Record<string, unknown> {
  const { pose } = SCHEDE[nome];
  if (pose.passo) return { ...pose.passo, passo: t * 5 };
  if (pose.volo) return { ...pose.volo, colpo: Math.sin(t * 9) };
  return pose.striscia ? { ...pose.striscia, onda: t * 5 } : Object.values(pose)[1];
}
export const prova: Prova = {
  durata: gruppi.length * DURA,
  regia: {
    luogo: "soglia",
    tagli: gruppi.map((_, n) => ({ fino: (n + 1) * DURA, fuoco: "figure", primoPiano: false })),
    camera: () => ({ x: X, y: Y - ALTO * 1.1, z: 1080 / (ALTO * 2.7) }),
    luce: () => LUCI.giorno,
    attori(i): Attore[] {
      const t = i.t % DURA;
      return gruppi[i.taglio.n].flatMap((nome, k) => {
        const s = SCHEDE[nome];
        const base = { chi: nome, x: X + (k - 1.5) * ALTO * 1.12, scala: Math.min(ALTO / s.alto, (ALTO * 1.05) / s.lungo) };
        const yaw = (Math.PI * 2 * t) / DURA;
        const giro = { yaw, testaYaw: yaw, ...Object.values(s.pose)[0] };
        const va = { yaw: 1.1, testaYaw: 1.1, ...moto(nome, t) };
        return [
          { ...base, y: Y - ALTO * 1.2, posa: giro as Attore["posa"] },
          { ...base, y: Y, posa: va as Attore["posa"] },
        ];
      });
    },
  },
};
