// s14 · Tiene (p.10): dietro di lui l'acqua delle tane si ferma, liscia. Il grido corre lungo la riva fino a Zara.
import { nellAcqua } from "../../../cel/cast/rocco/moto";
import { TANE, VARCO } from "../../../cel/luoghi/rive_basse";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Regia } from "../../../cel/motore/contratti";
import { batti, lerp, ondeggia, rampa } from "../../../cel/motore/numeri";
import { type Attore, NOTTE, argine, ombra, pausa, pelo, scena, zaraFerma } from "./comune";
import { diTraverso } from "./s13";

const { b } = scena("s14");
const [smise, tiene] = b;
const TESTA = pausa(smise, tiene) - 0.25;
const CORRE = tiene.a + 0.35;
const PIENA = 0.86;
const XZ = 4560;
const RIVA = [3330, 3700, 4080];

export const regia: Regia = {
  luogo: "rive_basse",
  fondale: "notteTempesta",
  cielo: 9,
  tagli: [{ fino: TESTA, primoPiano: false }, { fino: CORRE, primoPiano: false }, { fino: 99, primoPiano: false }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [2160, 980, 0.86], a: [2900, 1010, 0.95], morbida: true },
        { da: [3170, 1140, 1.55], a: [3180, 1135, 1.75], morbida: true },
        { da: [3480, 960, 1.05], a: [4420, 960, 1.12], morbida: true },
      ]),
      i.mondo,
    ),
  luce: () => NOTTE,
  meteo: () => ({ vento: 0.3, piena: PIENA }),
  attori(i): Attore[] {
    const { t } = i;
    const y = pelo(PIENA) + 4;
    const posa = diTraverso(i, 172);
    const su = rampa(t, TESTA + 0.1, TESTA + 0.5);
    const grida = i.bocca("gente");
    // il grido passa di voce in voce: ognuna si volta verso chi l'ha detto, poi verso la prossima
    const riva = RIVA.map((x, k): Attore => {
      const a = CORRE + 0.15 + k * 0.6;
      const g = rampa(t, a, a + 0.12) * (1 - rampa(t, a + 0.45, a + 0.6));
      return { chi: "lontra", x, y: argine(x) + 8, posa: { seme: k + 2, yaw: 0.3, testaYaw: lerp(-0.8, 0.85, rampa(t, a - 0.25, a + 0.05)), testaPitch: -0.18 * g, bocca: 0.7 * g, sorpresa: 0.4 * g, sorriso: 0.6 * rampa(t, a + 0.5, a + 0.8), chiuso: batti(t, [a + 1]) } };
    });
    const arriva = CORRE + 0.15 + RIVA.length * 0.6;
    const Z = zaraFerma(i, -1, [CORRE + 0.9, arriva + 1.7]);
    const lei = rampa(t, arriva - 0.2, arriva + 0.3);
    return [
      { chi: "rocco", x: VARCO.x, y: nellAcqua(pelo(PIENA), posa), posa: { ...posa, chiuso: batti(t, [1.2]) } },
      ...(i.taglio.n === 1 ? [] : riva),
      { chi: "zara", x: XZ, y: argine(XZ) + 10, posa: { ...Z, testaYaw: lerp(-0.3, -0.85, lei), testaPitch: -0.06 * lei, orecchie: [-0.25 * lei, -0.25 * lei], sorriso: 0.75 * rampa(t, arriva + 0.3, arriva + 1.2), sorpresa: 0.4 * lei * (1 - rampa(t, arriva + 0.6, arriva + 1.2)) } },
      { chi: "lontra", x: TANE[0].x + 110, y: y + 42 * (1 - su), finoA: y + 2, scala: 1.1, posa: { nuota: 1, seme: 1, yaw: -0.25, testaYaw: lerp(-0.95, 0.1, rampa(t, tiene.da - 0.7, tiene.da - 0.3)), testaPitch: -0.2 * rampa(t, tiene.da - 0.2, tiene.da), bocca: grida, sorpresa: 0.5 * rampa(t, TESTA + 0.4, TESTA + 0.7), sorriso: 0.7 * rampa(t, tiene.a, tiene.a + 0.3), chiuso: batti(t, [TESTA + 0.75]) } },
      { chi: "lontra", x: TANE[1].x - 80, y: y + 3 * ondeggia(t, 4), posa: { nuota: 1, seme: 4, yaw: -0.6, testaYaw: -0.8, chiuso: batti(t, [2.4]) } },
    ];
  },
  ombre: (i) => i.taglio.n === 1 ? [] : [...RIVA.map((x) => ombra(x, argine(x), 90)), ombra(XZ, argine(XZ) + 8, 200)],
  cose: () => [{ tipo: "spruzzi", piano: "dietro", dati: { x: VARCO.x + 60, y: pelo(PIENA) - 150, largo: 900, alto: 180, forza: 1, seme: 9 } }],
};
