// Cècca che recita: guarda, parla, vede il luccichio, e addio alla frase. È la prova di movimento, non la scena s10.
//   npm run cartone:cel -- --prova cartoni/cel/cast/cecca/recita.ts [--larghezza 960]
import { molla } from "../../inserti/posatoio";
import { camTra } from "../../motore/camera";
import type { Istante, Prova } from "../../motore/contratti";
import { LUCI } from "../../motore/luci";
import { batti, clamp, lerp, rampa } from "../../motore/numeri";
import { aScatti, atterra, saltello, stacco, volo } from "./gesti";
import type { PosaCecca } from "./posa";

const RAMO = { x: 1060, y: 930 };
const COSA = { x: 1610, y: 1216 };
const T = { parla: 3.4, vede: 5.0, parte: 6.3, terra: 7.5, prende: 9.3, via: 10.5 };

/** Dov'è e che cosa fa. */
function lei(i: Istante): { x: number; y: number; posa: PosaCecca } {
  const t = i.t;
  const vita: PosaCecca = { resp: Math.sin(t * 3.1), chiuso: batti(t, [0.9, 2.7, 9.05]) };
  if (t < T.parte) {
    const testa = aScatti(t, [
      [0, { testaYaw: 0.75, testaRoll: 0.1, testaPitch: 0.1, gx: 0.2, gy: 0.4 }],
      [0.7, { testaYaw: 0.35, testaRoll: 0.44, testaPitch: 0.16, gx: 0.3, gy: 0.6 }],
      [1.9, { testaYaw: 0.95, testaRoll: -0.22, testaPitch: 0.2, gx: 0.1, gy: 0.6 }],
      [3.1, { testaYaw: 0.5, testaRoll: 0.1, testaPitch: 0.05, gx: 0.2, gy: 0.3, furba: 0.8 }],
      [4.1, { testaYaw: 0.62, testaRoll: 0.24, testaPitch: 0.08, gx: 0.2, gy: 0.4, furba: 0.6 }],
      [T.vede, { testaYaw: 1.12, testaRoll: 0, testaPitch: 0.3, gx: 0.5, gy: 0.6, sorpresa: 1, pup: 0.8, cresta: 1 }],
      [5.7, { testaYaw: 1.05, testaRoll: 0.3, testaPitch: 0.36, gx: 0.5, gy: 0.7, sorpresa: 0.7, pup: 0.85, cresta: 0.6 }],
    ]);
    const parla = t > T.parla && t < T.vede - 0.1 ? Math.abs(Math.sin((t - T.parla) * 11)) * (0.5 + 0.35 * Math.sin(t * 5.3)) : 0;
    const sospesa = t >= T.vede - 0.1 ? 0.4 * (1 - rampa(t, 5.4, 5.6)) : 0;
    const busto = 0.05 + 0.1 * rampa(t, 0.7, 0.9) + 0.3 * rampa(t, T.vede, T.vede + 0.2);
    return { ...RAMO, posa: { ...vita, yaw: lerp(0.7, 1.05, rampa(t, T.vede + 0.1, T.vede + 0.35)), ...testa, bocca: parla + sospesa, busto, coda: 0.12 + (t > 1.9 && t < 2.15 ? 0.3 : 0) + 0.25 * rampa(t, T.vede, T.vede + 0.2) } };
  }
  if (t < T.terra) {
    // giù dal ramo: stacco, planata, arrivo
    const u = (t - T.parte) / (T.terra - T.parte);
    const s = clamp((u - 0.2) / 0.6);
    const x = lerp(RAMO.x, 1400, s);
    const y = lerp(RAMO.y, 1206, s * s) - Math.sin(s * Math.PI) * 40;
    const p = u < 0.5 ? stacco(u / 0.5) : atterra((u - 0.5) / 0.5);
    return { x, y, posa: { yaw: 1.1, testaYaw: 1.1, testaPitch: 0.35, pup: 0.85, gy: 0.4, ...p } };
  }
  if (t < T.prende) {
    // due saltelli obliqui, mai dritta sulla cosa; e tra uno e l'altro la guarda di lato
    const n = t < 8.3 ? 0 : 1;
    const h = saltello(clamp((t - (n ? 8.35 : 7.65)) / 0.5));
    const X = [1400, 1462, 1524];
    const Y = [1206, 1192, 1208];
    const testa = aScatti(t, [
      [T.terra, { testaYaw: 1.1, testaRoll: 0.1, testaPitch: 0.3, gy: 0.5, pup: 0.8 }],
      [8.18, { testaYaw: 0.5, testaRoll: 0.36, testaPitch: 0.28, gx: 0.5, gy: 0.6, pup: 0.8 }],
      [8.9, { testaYaw: 1.2, testaRoll: 0, testaPitch: 0.42, gx: 0.3, gy: 0.7, pup: 0.9 }],
    ]);
    return { x: lerp(X[n], X[n + 1], h.strada), y: lerp(Y[n], Y[n + 1], h.strada) - h.aria * 46, posa: { ...vita, yaw: n ? 1.35 : 0.8, ...h.posa, ...testa } };
  }
  if (t < T.via) {
    // il becco giù, e su con la cosa; un'occhiata a noi
    const g = rampa(t, T.prende, T.prende + 0.17) * (1 - rampa(t, 9.62, 9.8));
    const testa = aScatti(t, [
      [9.7, { testaYaw: 1.25, testaRoll: 0, testaPitch: 0 }],
      [10.05, { testaYaw: 0.3, testaRoll: 0.2, testaPitch: -0.05 }],
    ]);
    const giu: PosaCecca = { busto: lerp(0.35, 0.95, g), giu: 0.92 * g, testaYaw: 1.35, testaPitch: 0.95 * g, coda: 0.5 + 0.35 * g };
    return { x: 1524, y: 1208, posa: { ...vita, yaw: 1.35, ...giu, ...(t > 9.7 ? testa : {}), felice: 0, preda: t > 9.55 ? 1 : 0 } };
  }
  // via, bassa sopra l'erba
  const u = t - T.via;
  const v = volo(u);
  const a = clamp(u / 0.7);
  const strada = 520 * Math.max(0, u - 0.25) + 60 * Math.max(0, u - 0.25) ** 2;
  const s = a < 1 ? stacco(a) : v.posa;
  return { x: 1524 + strada, y: 1208 - 95 * rampa(u, 0.25, 1.3) - (a < 1 ? 0 : v.dy) - 14 * Math.max(0, u - 1), posa: { yaw: 1.3, testaYaw: 1.3, testaPitch: 0.05, preda: 1, rollio: -0.06, ...s } };
}

export const prova: Prova = {
  durata: 13.4,
  regia: {
    luogo: "soglia",
    tagli: [{ fino: T.parte - 0.4, fuoco: "figure", primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => {
      if (i.taglio.n === 0) return camTra([1130, 850, 2.5], [1150, 850, 2.75], i.taglio.u, true);
      const p = camTra([1330, 1010, 1.35], [1500, 1080, 1.9], rampa(i.t, 6.6, 9), true);
      return { x: p.x + 520 * Math.max(0, i.t - 11) * rampa(i.t, 11, 11.8), y: p.y - 50 * rampa(i.t, 10.8, 12.4), z: lerp(p.z, 1.25, rampa(i.t, 10.4, 12)) };
    },
    luce: () => LUCI.giorno,
    attori: (i) => {
      const l = lei(i);
      return [{ chi: "cecca", x: l.x, y: l.y + (i.t < T.parte ? molla(i.t - T.vede) * 0.15 : 0), posa: l.posa }];
    },
    ombre: (i) => {
      const l = lei({ ...i, t: i.q });
      const alto = clamp((1206 - l.y) / 300);
      return i.t < T.parte ? [] : [{ x: l.x - alto * 25, y: 1212, a: lerp(80, 130, alto), b: lerp(13, 18, alto), forza: 0.6 * (1 - alto * 0.7) }];
    },
    cose: (i) => [
      { tipo: "posatoio", piano: "dietro", dati: { ...RAMO, lungo: 1000, u: i.q - T.parte - 0.35 } },
      { tipo: "luccichio", piano: "dietro", dati: { ...COSA, u: i.q - T.vede, resta: i.q < T.prende + 0.25 ? 1 : 0 } },
    ],
  },
};
