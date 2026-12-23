// Il foglio in movimento dei personaggi nuovi di ep02 (e Cervara di ep03), da far vedere a Ray.
//   npm run cartone:cel -- --prova cartoni/cel/cast/brenta/foglio_ep02.ts
import type { Attore, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, lerp, rampa } from "../../motore/numeri";
import type { PosaCustode } from "../custode/posa";
import type { PosaFolaga } from "../folaga";
import type { PosaLince } from "../lince/posa";
import { passoLince } from "../lince/posa";
import type { PosaRocco } from "../rocco/posa";
import type { PosaZara } from "../zara/posa";
import { barca } from "../../inserti/barca/bordo";
import type { PosaBrenta } from ".";
import { annoda } from "../lontra/gesti";

const Y = 1190;
const parla = (t: number, a: number, b: number) => (t > a && t < b ? 0.42 * Math.abs(Math.sin((t - a) * 8)) : 0);
const cenno = (t: number, a: number, fin = 1) => fin * (rampa(t, a, a + 0.4) - rampa(t, a + 0.7, a + 1.2));
const nave = (t: number) => barca({ x: 480 + 95 * Math.min(t, 7), y: 1060, t, fase: t / 2.4, fermo: rampa(t, 6.4, 7.8), carico: 0.3 });

export const prova: Prova = {
  durata: 46,
  regia: {
    luogo: "soglia",
    // 0 barca · 1 Brénta annoda · 2 Custode · 3 linci · 4 la piccola · 5 folaga · 6 Cervara · 7 Cervara cammina · 8 tutti
    tagli: [9, 14.5, 20.5, 25, 30.5, 34, 39, 41.6, 99].map((fino, n) => ({ fino, primoPiano: false, ...([1, 2, 6].includes(n) ? { fuoco: "figure" as const } : {}) })),
    camera: (i) => [
      { x: 500 + 95 * Math.min(i.t, 7), y: 690, z: 1.2 },
      { x: 1215, y: 880, z: 1.65 },
      { x: 1290, y: 950, z: 1.55 },
      { x: 1200, y: 860, z: 0.86 },
      { x: 1200, y: 940, z: 1.35 },
      { x: 660, y: 1000, z: 2.2 },
      { x: 1220, y: 870, z: 1.5 },
      { x: 1200, y: 930, z: 1.2 },
      { x: 1230, y: 790, z: 0.72 },
    ][i.taglio.n],
    luce: (i) => (i.taglio.n === 5 ? LUCI.albaFredda : LUCI.giorno),
    attori(i): Attore[] {
      const { t } = i;
      const ch = batti(t, [1.4, 4.8, 8.2, 10.2, 13.1, 16.4, 21.1, 24.2, 31.3, 34.8, 38.3, 40.4, 43.2]);
      switch (i.taglio.n) {
        case 0: {
          const b = nave(t);
          const br: PosaBrenta = { yaw: b.yaw, testaYaw: 1, ...b.voga(), chiuso: ch, sorriso: 0.6, bocca: parla(t, 2.6, 4.4) };
          const z: PosaZara = { yaw: 0.9, testaYaw: lerp(0.8, -0.5, rampa(t, 2.6, 3.4) - rampa(t, 5, 5.8)), chiuso: batti(t, [2.2, 6]) };
          return [{ chi: "zara", ...b.posto(0.3), posa: z }, { chi: "brenta", ...b.poppa, posa: br }];
        }
        case 1: {
          const br: PosaBrenta = { yaw: 0.45, testaYaw: 0.35, ...annoda(t - 9), rete: 1, chiuso: ch, sorriso: 0.5, bocca: parla(t, 11, 12.8), gy: 0.5 * (1 - rampa(t, 10.6, 11)) };
          return [{ chi: "brenta", x: 1200, y: Y, posa: br }];
        }
        case 2: {
          const r = rampa(t, 16.2, 16.9) - rampa(t, 17.1, 17.6);
          const g = rampa(t, 18.4, 19.8);
          const posa: PosaCustode = { rivalba: true, yaw: 0.75, testaYaw: lerp(0.35, 1.2, g), collo: lerp(0.15, 0.85, rampa(t, 14.8, 16.2)) + 0.12 * g, testaPitch: 0.14 * g, respiro: r, bocca: 0.8 * parla(t, 17.4, 18.3), chiuso: ch };
          return [{ chi: "custode", x: 1200, y: Y, posa }];
        }
        case 3:
          return [1, 2, 3, 4, 5, 6].map((seme, k): Attore => {
            const d = k < 3 ? 1 : -1;
            const posa: PosaLince = { seme, yaw: 0.5 * d, inPiedi: k % 2, testaYaw: 0.35 * d, testaPitch: 0.3 * cenno(t, 21.4 + k * 0.4), chiuso: batti(t, [20.9 + k * 0.3, 23.9 + k * 0.15]), resp: Math.sin(t * 2 + k) };
            return { chi: "lince", x: 300 + k * 365, y: Y + (k % 2 ? 0 : 26), posa };
          });
        case 4: {
          const u = rampa(t, 28.6, 29.2);
          const piccola: PosaLince = { seme: 8, piccola: 1, yaw: 0.5 - 0.9 * u, testaYaw: 0.45 - 1.3 * u, testaRoll: 0.14 * (rampa(t, 26, 26.5) - u), sorpresa: 0.6 * (1 - u), pup: 0.6, chiuso: batti(t, [25.8, 27.4]) };
          const madre: PosaLince = { seme: 9, inPiedi: 1, yaw: 0.7, testaYaw: 0.75, testaPitch: 0.26 * cenno(t, 27.6, 0.6), chiuso: batti(t, [26.6, 29.6]) };
          return [{ chi: "lince", x: 900, y: Y - 20, posa: madre }, { chi: "lince", x: 1400, y: Y, scala: 0.6, posa: piccola }];
        }
        case 5: {
          const s = 105 * Math.min(t - 30.5, 1.4);
          const verso = (a: number) => rampa(t, a, a + 0.1) * (1 - rampa(t, a + 0.28, a + 0.45));
          const posa: PosaFolaga = { yaw: 1.1, testaYaw: 0.9, passo: t < 31.9 ? s / 9 + 0.01 : 0, chiama: verso(32.3) + verso(33), chiuso: batti(t, [31.2]) };
          return [{ chi: "folaga", x: 500 + s, y: 1100, posa }];
        }
        case 6: {
          const z = rampa(t, 35.4, 36.1) - rampa(t, 37.4, 38);
          const liscia = z > 0.98 ? Math.sin((t - 36.1) * 8) * 0.05 : 0;
          const posa: PosaLince = { yaw: 0.6, testaYaw: lerp(0.5, 0.25, z), zampaAlCiuffo: z + liscia, ciuffi: [0.25 * (1 - rampa(t, 36, 37.2)), 0], chiuso: ch };
          return [{ chi: "cervara", x: 1200, y: Y, posa }];
        }
        case 7: {
          const d = 175 * (t - 39);
          const posa: PosaLince = { inPiedi: 1, yaw: 1.15, testaYaw: 1, passo: passoLince(d) + 0.01, chiuso: ch };
          return [{ chi: "cervara", x: 960 + d * 0.91, y: Y, posa }];
        }
        default: {
          const p = <T,>(chi: string, x: number, posa: T, y = Y, scala = 1): Attore => ({ chi, x, y, scala, posa: posa as Attore["posa"] });
          return [
            p<PosaCustode>("custode", 2290, { rivalba: true, yaw: -0.8, chiuso: ch }),
            p<PosaRocco>("rocco", 420, { yaw: 0.6, chiuso: batti(t, [42.6]) }, Y - 20),
            p<PosaZara>("zara", 860, { yaw: 0.2, chiuso: batti(t, [44.1]) }),
            p<PosaBrenta>("brenta", 1190, { yaw: -0.3, chiuso: ch }),
            p<PosaLince>("cervara", 1500, { yaw: -0.4, chiuso: batti(t, [43.8]) }),
            p<PosaLince>("lince", 1800, { seme: 8, piccola: 1, yaw: -0.4, chiuso: ch }, Y, 0.6),
          ];
        }
      }
    },
    cose: (i) => (i.taglio.n === 0 ? [nave(i.t).dietro, nave(i.t).davanti] : []),
    ombre: (i) => ([1, 2, 6].includes(i.taglio.n) ? [{ x: 1200, y: Y + 5, a: 210, b: 34, forza: 0.6 }] : []),
  },
};
