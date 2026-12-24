// cartoni/cel/prove/schede.ts — come si guarda un personaggio prima che entri in scena: ogni posa da otto lati, e in moto.
//
// Vale per ogni storia: le schede le dà lei, in cel/schede/index.ts (`SCHEDE`), con due pagine di una riga, prova.ts e moto.ts.
// Il controllo è test/cartoni.schede.test.ts. Doc: docs/CEL.md, «Come si costruisce un personaggio».
import type { Attore, PosaBase, Prova } from "../motore/contratti";
import { LUCI } from "../motore/luci";

export interface Scheda {
  /** quanto è alto e quanto è lungo di profilo, a grandezza sua: serve solo a impaginarlo */
  alto: number;
  lungo: number;
  /** le pose che le scene usano davvero: fermo, passo, seduto, e i gesti suoi */
  pose: Readonly<Record<string, PosaBase & Record<string, unknown>>>;
}
export type Schede = Readonly<Record<string, Scheda>>;

/** Gli otto lati: quasi di profilo, tre quarti, di fronte, tre quarti, profilo, di spalle a metà, di spalle. */
export const GIRI = [-1.35, -0.7, 0, 0.8, 1.57, 1.9, 2.4, 3.14] as const;

const FPS = 24;
/** il mezzo del foglio, e la sua riga di terra (luoghi/foglio) */
const [X, Y] = [2650, 2000];

/** Un foglio per fotogramma, due pose per foglio, ognuna da otto lati. */
export function foglio(S: Schede): Prova {
  const F = Object.entries(S).flatMap(([chi, s]) => {
    const p = Object.keys(s.pose);
    return Array.from({ length: Math.ceil(p.length / 2) }, (_, i) => ({ chi, pose: p.slice(i * 2, i * 2 + 2) }));
  });
  /** chi è più alto del quadro si guarda rimpicciolito: la camera non può uscire dal luogo */
  const riduce = (chi: string) => Math.min(1, 540 / S[chi].alto);
  /** lo spazio di un personaggio accanto all'altro, e il foglio tutto in quadro */
  const passo = (chi: string) => Math.max(S[chi].lungo, S[chi].alto * 0.7) * riduce(chi);
  return {
    durata: F.length / FPS,
    regia: {
      luogo: "foglio",
      tagli: F.map((_, i) => ({ fino: (i + 1) / FPS, fuoco: "figure", primoPiano: false })),
      camera(i) {
        const { chi } = F[i.taglio.n];
        const h = S[chi].alto * riduce(chi);
        return { x: X, y: Y - h * 1.05, z: Math.min(1920 / (passo(chi) * GIRI.length + S[chi].lungo * riduce(chi) * 0.25), 1080 / (h * 2.5)) };
      },
      luce: () => LUCI.giorno,
      attori(i): Attore[] {
        const { chi, pose } = F[i.taglio.n];
        const s = S[chi];
        return pose.flatMap((nome, r) => GIRI.map((yaw, k) => ({ chi, x: X + (k - (GIRI.length - 1) / 2) * passo(chi), y: Y - (1 - r) * s.alto * riduce(chi) * 1.18, scala: riduce(chi), posa: { yaw, testaYaw: yaw, ...s.pose[nome] } as Attore["posa"] })));
      },
    },
  };
}

/** Il suo modo di andare: il passo, il volo, la striscia; chi non ne ha gira soltanto. */
function va({ pose }: Scheda, t: number): Record<string, unknown> {
  if (pose.passo) return { ...pose.passo, passo: t * 5 };
  if (pose.volo) return { ...pose.volo, colpo: Math.sin(t * 9) };
  return pose.striscia ? { ...pose.striscia, onda: t * 5 } : (Object.values(pose)[1] ?? {});
}

/** Quattro per volta: ognuno gira su se stesso (riga sopra) e si muove (riga sotto). */
export function moto(S: Schede): Prova {
  const DURA = 3;
  /** ognuno alto uguale nel quadro: qui si guarda come si muove, non quanto è grande */
  const ALTO = 300;
  const chi = Object.keys(S);
  const gruppi = Array.from({ length: Math.ceil(chi.length / 4) }, (_, n) => chi.slice(n * 4, n * 4 + 4));
  return {
    durata: gruppi.length * DURA,
    regia: {
      luogo: "foglio",
      tagli: gruppi.map((_, n) => ({ fino: (n + 1) * DURA, fuoco: "figure", primoPiano: false })),
      camera: () => ({ x: X, y: Y - ALTO * 1.1, z: 1080 / (ALTO * 2.7) }),
      luce: () => LUCI.giorno,
      attori(i): Attore[] {
        const t = i.t % DURA;
        return gruppi[i.taglio.n].flatMap((nome, k) => {
          const s = S[nome];
          const base = { chi: nome, x: X + (k - 1.5) * ALTO * 1.12, scala: Math.min(ALTO / s.alto, (ALTO * 1.05) / s.lungo) };
          const yaw = (Math.PI * 2 * t) / DURA;
          const giro = { yaw, testaYaw: yaw, ...Object.values(s.pose)[0] };
          const andando = { yaw: 1.1, testaYaw: 1.1, ...va(S[nome], t) };
          return [
            { ...base, y: Y - ALTO * 1.2, posa: giro as Attore["posa"] },
            { ...base, y: Y, posa: andando as Attore["posa"] },
          ];
        });
      },
    },
  };
}
