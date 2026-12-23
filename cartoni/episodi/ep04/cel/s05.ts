// s05 · Nessuno comandava (p.3): lontre in acqua, linci che vanno, un Custode che conta le teste.
import { camTra, respiro } from "../../../cel/motore/camera";
import { passoLince } from "../../../cel/cast/lince/posa";
import type { Regia } from "../../../cel/motore/contratti";
import { batti, lerp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { type Attore, NOTTE, argine, linceFerma, ombra, pelo, scena } from "./comune";

const { b } = scena("s05");
const STACCO = lerp(b[0].da, b[0].a, 0.6);
const PIENA = 0.55;
const XC = 3800;
const lince = (t: number, x0: number, v: number) => x0 + v * t;

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "notteTempesta",
  cielo: 9,
  tagli: [{ fino: STACCO, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) => respiro(i.taglio.n ? camTra([3790, 1000, 1.12], [3760, 1005, 1.22], i.taglio.u, true) : camTra([3000, 930, 0.68], [3320, 950, 0.74], i.taglio.u, true), i.mondo),
  luce: () => NOTTE,
  meteo: () => ({ vento: 0.4, piena: PIENA }),
  attori(i): Attore[] {
    const { t } = i;
    const y = pelo(PIENA) + 4;
    const nuota = (x: number, seme: number, v: number): Attore => ({ chi: "lontra", x: x + v * t, y: y + 3 * ondeggia(t * 1.3, seme), posa: { nuota: 1, seme, yaw: 1.05 * Math.sign(v), testaYaw: 0.85 * Math.sign(v) + 0.15 * ondeggia(t, seme), chiuso: batti(t, [1 + seme * 0.6]) } });
    const corre = (x0: number, v: number, seme: number, giu = 0): Attore => {
      const x = lince(t, x0, v);
      const s = Math.sign(v) as 1 | -1;
      return { chi: "lince", x, y: argine(x) + giu, posa: { ...linceFerma(i, s, seme, [2]), yaw: 1.15 * s, testaYaw: 1 * s, corsa: 0.3, passo: passoLince(Math.abs(v * t) / 0.91, 0.3) + seme } };
    };
    // conta: una testa, un'altra, un'altra
    const conta = Math.floor(Math.max(0, t - 1) / 0.85);
    const occhi = [-0.7, -0.35, 0, 0.35];
    const k = conta % 4;
    const testa = lerp(occhi[(k + 3) % 4], occhi[k], rampa(((t - 1) / 0.85) % 1, 0, 0.35));
    return [
      corre(2580, 205, 2, -14),
      corre(3260, 205, 5, -14),
      { chi: "custode", x: XC, y: argine(XC) + 6, posa: { yaw: -0.35, testaYaw: testa, collo: 0.75, testaPitch: 0.16 + 0.05 * Math.sin(t * 7.4), chiuso: batti(t, [2.2, 6.1]) } },
      nuota(2850, 1, 62),
      nuota(3560, 2, 40),
      nuota(4500, 3, -14),
    ];
  },
  ombre: () => [ombra(XC, argine(XC), 240)],
};
