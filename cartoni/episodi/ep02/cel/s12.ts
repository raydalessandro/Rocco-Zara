// s12 · Fermo come un sasso (p.8): per Zara è un salto; per Rocco una trattativa. Poi sta, e non osa respirare.
import { POSE, cammina, fermo, ombraSotto, saggia } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import { MOLO } from "../../../cel/luoghi/vespro_molo";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { clamp, lerp, rampa } from "../../../cel/motore/numeri";
import { POSTI, att, brentaSta, ciglia, frase, ombraDi, ormeggio, quando, zaraSta } from "./vespro";

const YAW = -1.1;
const Y = MOLO.y;
const ARRIVO = 2330;
/** Il bordo di poppa sta un poco più su delle assi del molo. */
const GRADINO = { alto: 34, cede: 20 };

const primo = (i: Istante) => quando(i, "Per Rocco") + 0.1;
const secondo = (i: Istante) => frase(i, "Tu al centro").a + 0.35;
/** Quando è ormai seduto al centro, dopo lo stacco. */
const aBordo = (i: Istante) => i.taglio.n >= 2;

function saggi(i: Istante) {
  const [a, b] = [primo(i), secondo(i)].map((da) => saggia(i.t, { da, ...GRADINO }));
  return i.t < primo(i) + 2.8 ? a : b;
}
function barca(i: Istante) {
  if (!aBordo(i)) return ormeggio(i, { carico: 0.2 + 0.45 * saggi(i).peso, onda: 0.45 + 0.9 * saggi(i).peso });
  // s'inclina, ci pensa, decide di reggere
  const u = i.t - quando(i, "La barca s'inclin");
  return ormeggio(i, { carico: 1, onda: 0.4 + 2.6 * rampa(u, 0, 0.6) * (1 - rampa(u, 1.4, 3)) });
}

const lui = (i: Istante): { x: number; posa: PosaRocco; scala: number } => {
  const durata = 2.2;
  const passi = { da: primo(i) - durata - 0.1, durata, passi: 4, yaw: YAW };
  const w = cammina(i.t, passi);
  const tutto = cammina(99, passi).dx;
  const s = saggi(i);
  const f = fermo(i.mondo, YAW);
  return {
    x: ARRIVO - tutto + w.dx,
    scala: w.scala,
    posa: { ...f, ...w.posa, ...s.posa, testaYaw: -1.0, testaPitch: 0.16 + w.posa.testaPitch! + s.posa.testaPitch!, pena: 0.35 + 0.4 * s.peso, orecchie: [f.orecchie[0] + 0.3 * s.peso, f.orecchie[1] + 0.3 * s.peso], gx: -0.3, chiuso: ciglia(i, "rocco", [2.1, 7.4]), sorriso: -0.1 * s.peso },
  };
};

/** Il salto: dal molo al suo posto, un arco solo. */
function lei(i: Istante): Attore {
  const da = quando(i, "fu un salto") - 0.45;
  const u = clamp((i.t - da) / 0.62);
  const E = zaraSta(i, [3.3, 6.6, 11.4, 16.9, 20.6]);
  const posto = barca(i).posto(aBordo(i) ? POSTI.zara : 0.02, -30, 0);
  if (u >= 1) {
    // atterra guardando la prua; poi si siede e si gira, passando di fronte
    const giu = da + 0.62;
    const siede = rampa(i.t, giu + 0.1, giu + 0.8);
    const gira = rampa(i.t, giu + 0.15, giu + 0.95);
    const colpo = rampa(i.t, giu, giu + 0.08) * (1 - rampa(i.t, giu + 0.12, giu + 0.6));
    const verso = aBordo(i) ? { yaw: -0.55, testaYaw: -0.7, gx: -0.4 } : { yaw: 0.7, testaYaw: 0.75, gx: 0.4 };
    return att("zara", posto, {
      ...E,
      yaw: lerp(-1.15, verso.yaw, gira),
      testaYaw: lerp(-1.1, verso.testaYaw, rampa(i.t, giu + 0.05, giu + 0.8)),
      testaPitch: lerp(0.06, -0.12, siede),
      gx: verso.gx * gira,
      gy: -0.3 * gira,
      inPiedi: 1 - siede,
      schiaccia: 0.3 * colpo,
      corsa: 1 - rampa(i.t, giu, giu + 0.15),
      passo: 2.4,
      ampiezza: 1 - rampa(i.t, giu, giu + 0.3),
      coda: lerp(0.6, E.coda ?? 0, siede),
      sorriso: 0.25 * siede,
    });
  }
  const x0 = 2110;
  const carica = rampa(i.t, da - 0.4, da);
  return att(
    "zara",
    { x: lerp(x0, posto.x, u), y: lerp(Y + 8, posto.y, u) - Math.sin(Math.PI * u) * 170 },
    { ...E, inPiedi: 1, yaw: -1.15, testaYaw: -1.1, testaPitch: 0.06, schiaccia: 0.35 * carica * (1 - rampa(u, 0, 0.2)), corsa: u > 0 ? 1 : 0, passo: u > 0 ? lerp(0.3, 2.4, u) : 0, ampiezza: u > 0 ? 1 : 0, coda: 0.6 * rampa(u, 0, 0.3) },
  );
}

export const regia: Regia = {
  luogo: "vespro_molo",
  cielo: 2,
  tagli: [
    { fino: 5.9, primoPiano: false },
    { fino: 9.75, primoPiano: false },
    { fino: 17.05, primoPiano: false },
    { fino: 99, fuoco: "figure", primoPiano: false },
  ],
  camera(i) {
    const b = ormeggio(i, { onda: 0, carico: 1 });
    const r = b.posto(POSTI.rocco, 0, 0);
    return respiro(
      perTaglio(i, [
        { da: [1900, 930, 0.74], a: [1860, 925, 0.78] },
        { da: [1560, 960, 0.86], a: [1600, 960, 0.92] },
        { da: [1180, 910, 0.72], a: [1180, 925, 0.82] },
        { da: [r.x - 60, r.y - 400, 1.35], a: [r.x - 80, r.y - 430, 1.6] },
      ]),
      i.mondo,
    );
  },
  luce: () => LUCI.giorno,
  meteo: () => ({ vento: 0.2, nebbia: 0.2, luccichii: 0.35 }),
  attori(i) {
    const b = barca(i);
    const B = brentaSta(i, [3.6, 8.9, 14.6]);
    if (!aBordo(i)) {
      const r = lui(i);
      const brenta = att("brenta", b.posto(0.5, 0, 0), { ...B, yaw: 0.8, testaYaw: 0.95, testaPitch: -0.12, testaRoll: B.testaRoll! + 0.1 * rampa(i.t, 5.5, 6.2), gx: 0.4, gy: -0.2 });
      return [brenta, lei(i), att("rocco", { x: r.x, y: Y - 4 }, r.posa, { scala: r.scala })];
    }
    // non si muove niente: solo gli occhi, e un orecchio
    const muove = frase(i, "Era il muoversi");
    const occhi = rampa(i.t, 18.2, 18.35) - 2 * rampa(i.t, 19.5, 19.65) + rampa(i.t, muove.a - 0.5, muove.a - 0.35);
    const u = i.t - quando(i, "La barca s'inclin");
    const paura = rampa(u, 0, 0.4) * (1 - rampa(u, 2, 3));
    const rocco: PosaRocco = { ...POSE.inBarca, yaw: -0.6, testaYaw: -0.4, gx: 0.6 * occhi, gy: 0.3 * paura, pena: 0.45 + 0.35 * paura, chiuso: ciglia(i, "rocco", [12.7, 21.6]), orecchie: [0.12 + 0.3 * paura, 0.12 + 0.3 * paura] };
    return [
      att("rocco", b.posto(POSTI.rocco, 0, 0), rocco),
      att("brenta", b.poppa, { ...B, yaw: -0.7, testaYaw: -0.85, testaPitch: -0.12, testaRoll: B.testaRoll! + 0.18 * rampa(u, 0.6, 1.4) * (1 - rampa(u, 2.6, 3.2)), gx: -0.4, gy: -0.2, sorriso: 0.35 + 0.35 * rampa(u, 2.5, 3.2) }),
      lei(i),
    ];
  },
  cose: (i) => [barca(i).dietro, barca(i).davanti],
  ombre(i) {
    if (aBordo(i)) return [];
    const z = lei(i);
    return [...ombraSotto(lui(i).x, Y - 4, YAW), ...(z.x > 1980 ? [ombraDi(z.x, Y + 8, 200)] : [])];
  },
};
