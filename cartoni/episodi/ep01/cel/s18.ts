// s18 · Grande come una riva (p.15): acqua e rumore; Rocco si pianta di traverso al vento, e la sua ombra diventa un posto.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { dopoAttesa } from "../attese";
import { quando } from "./incontro";
import { CONCA, PIANTATO, RIPARATA, att, ciglia, lampoPrima, nottePiu, ombreRiparo, roccoRipara, zaraRiparata } from "./tempesta";
import { rigira } from "./rigiro";

/** I tre tuoni del copione, dentro le tre frasi. */
const tuoni = (i: Istante) => [i.battute[0].da + 0.2, i.battute[1].da + 1.22, i.battute[2].da + 2.71] as const;
const lampi = (i: Istante, t: number) => {
  const [a, b, c] = tuoni(i);
  return Math.max(lampoPrima(t, a, 0.8), lampoPrima(t, b, 0.5), lampoPrima(t, c, 0.4));
};

function lui(i: Istante): Attore {
  const [, pianta, ombra] = i.battute;
  const P = roccoRipara(i);
  if (i.taglio.n === 0) {
    // ancora non sa che fare: la testa bassa, l'acqua addosso
    return att("rocco", PIANTATO, CONCA, { ...P, pianta: 0, pena: 0.7, testaPitch: 0.3, spinta: 0.1 + 0.2 * Math.sin(i.mondo * 2.4) });
  }
  if (i.taglio.n === 1) {
    // una zampa, larga; poi giù col peso, e non si muove più
    const w = quando(pianta, "piantò");
    const k = rampa(i.t, w - 0.1, w + 0.55);
    return att("rocco", PIANTATO, CONCA, {
      ...P,
      pianta: k,
      spinta: P.spinta! * k,
      zampaAlta: 0.8 * Math.sin(Math.PI * rampa(i.t, w - 0.6, w + 0.12)),
      testaPitch: lerp(0.3, 0.16, k),
      pena: 0.7 * (1 - k),
      gx: -0.6,
      gy: 0.1,
      basso: 0.7,
      chiuso: 0.12,
    });
  }
  // abbassa gli occhi: lei è lì
  const g = rampa(i.t, ombra.da + 0.4, ombra.da + 1.6);
  return att("rocco", PIANTATO, CONCA, { ...P, testaPitch: 0.2 + 0.1 * g, gy: 0.35 + 0.4 * g, sorriso: 0.15 * g, chiuso: Math.max(0.2, ciglia(i, "rocco", [11.2, 14.9])), gx: -0.3 - 0.1 * g });
}

function lei(i: Istante): Attore {
  const Z = zaraRiparata(i, [10.4]);
  const c = tuoni(i)[2];
  const n = i.taglio.n;
  if (n < 2) {
    const s = rampa(i.t, tuoni(i)[n] - 0.05, tuoni(i)[n] + 0.12) * (1 - rampa(i.t, tuoni(i)[n] + 0.7, tuoni(i)[n] + 1.6));
    return att("zara", RIPARATA, CONCA + 6, { ...Z, schiaccia: 0.3 + 0.3 * s, orecchie: [0.55 + 0.35 * s, 0.55 + 0.35 * s], gonfia: 0.3 * s, testaYaw: 0.55, testaPitch: -0.12, gx: 0.35, gy: -0.4 }, { ombraAddosso: { x: -500, forza: 0.12 } });
  }
  // conta i tuoni: a ogni tuono un orecchio; poi alza gli occhi verso il fiato di lui, e si lascia andare
  const s = rampa(i.t, c, c + 0.12) * (1 - rampa(i.t, c + 0.35, c + 0.8));
  const su = rampa(i.t, c + 0.7, c + 1.5);
  const quieta = rampa(i.t, c + 1.4, i.durata - 0.4);
  return att(
    "zara",
    RIPARATA,
    CONCA + 6,
    {
      ...Z,
      testaYaw: lerp(0.15, 0.6, su),
      testaPitch: lerp(0.02, -0.2, su) + 0.08 * quieta,
      gx: lerp(0, 0.35, su),
      gy: lerp(0.1, -0.6, su) + 0.3 * quieta,
      gonfia: 0.15 * s,
      sorriso: 0.25 * quieta,
      schiaccia: 0.2 * (1 - quieta),
      chiuso: Math.max(Z.chiuso, 0.12 * quieta),
      orecchie: [lerp(0.5, 0.15, quieta) - 0.4 * s, lerp(0.5, 0.15, quieta)],
    },
    { bordo: 0.6, ombraAddosso: { x: -500, forza: 0.12 } },
  );
}

export const regia: Regia = rigira(dopoAttesa("s18", {
  luogo: "soglia_conca",
  fondale: "notteTempesta",
  cielo: 1,
  mondoDa: 250,
  tagli: [{ fino: 3.4 }, { fino: 8.85, fuoco: "terra" }, { fino: 99, fuoco: "figure" }],
  camera(i) {
    if (i.taglio.n === 1) {
      // alle zampe, mentre si piantano; poi su, tutta la riva che è
      const su = rampa(i.t, quando(i.battute[1], "piantò") + 0.5, quando(i.battute[1], "riva"));
      return respiro({ x: lerp(1830, 1420, su), y: lerp(1090, 830, su), z: lerp(1.5, 0.82, su) }, i.mondo * 1.6);
    }
    return respiro(
      perTaglio(i, [
        { da: [1430, 850, 0.68], a: [1400, 850, 0.74] },
        { da: [0, 0, 1], a: [0, 0, 1] },
        { da: [1350, 830, 0.92], a: [1200, 860, 1.2], morbida: true },
      ]),
      i.mondo * 1.6,
    );
  },
  luce: (i) => nottePiu(lampi(i, i.t)),
  meteo: (i) => ({ vento: 1, verso: -1, pioggia: i.taglio.n === 2 ? 0.7 : 1, lampo: lampi(i, i.t), ...(i.taglio.n === 0 ? { saetta: { x: 0.24, seme: 4 } } : {}) }),
  attori: (i) => [lui(i), lei(i)],
  ombre: ombreRiparo,
}), [
  { chi: "zara", gesto: "sollievo", su: "sul suo fiato" },
]);
