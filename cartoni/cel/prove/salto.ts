// Prova del salto e della coda: Zara corre nel canneto, salta su un masso, atterra, trova Rocco, e si siede.
// `--prova cartoni/cel/prove/salto.ts --foglio 12`. Con `scena(false)` si vede come si faceva prima.
import { fermo } from "../cast/rocco/moto";
import { type PosaZara, passoZara } from "../cast/zara/posa";
import { posaSalto } from "../cast/zara/salto";
import { sopra } from "../inserti/masso";
import { respiro } from "../motore/camera";
import type { Attore, Istante, Prova } from "../motore/contratti";
import { LUCI } from "../motore/luci";
import { clamp, lerp, ondeggia, rampa } from "../motore/numeri";
import { type Salto, salta, volo } from "../motore/salto";

const YAW = 1.25;
const TERRA = 1262;
const VELOCE = 800;
const STACCO = 1.6;
const MASSO = { x: 2630, y: 1286, w: 520, h: 168, seme: 953, piatto: 0.85 };
const QUI = { x: 2620, y: sopra(MASSO, 2620) };
const S: Salto = { stacco: STACCO, da: { x: 2230, y: TERRA }, a: QUI, alto: 95 };
const TOCCA = STACCO + volo(S).tutto;

function lei(i: Istante, nuova: boolean): Attore<PosaZara> {
  const { t } = i;
  const siede = rampa(t, TOCCA + 1.5, TOCCA + 2.3);
  const guarda = rampa(t, TOCCA + 0.4, TOCCA + 1);
  const strada = VELOCE * (Math.min(t, STACCO) - STACCO);
  const passo = passoZara(strada / Math.sin(YAW), 1) + 0.001;
  const sta: PosaZara = { inPiedi: 1 - siede, yaw: lerp(YAW, 0.75, siede), testaYaw: lerp(1.1, 1.0, guarda), testaPitch: -0.16 * guarda, gx: 0.4 * guarda, gy: -0.3 * guarda, coda: 0.35 * (1 - siede), sorriso: 0.5 * guarda, resp: Math.sin(t * 3), pup: 0.5, orecchie: [0.05 + ondeggia(t, 3) * 0.07, 0.05 + ondeggia(t, 9) * 0.07] };
  const corre: PosaZara = { inPiedi: 1, corsa: 1, passo, ampiezza: 1, yaw: YAW, testaYaw: 1.1, orecchie: [0.45, 0.45], coda: 0.35 };
  if (t < STACCO) return { chi: "zara", x: S.da.x + strada, y: TERRA, posa: corre };
  if (!nuova) {
    const u = clamp((t - STACCO) / (TOCCA - STACCO));
    if (u >= 1) return { chi: "zara", ...QUI, posa: { ...sta, schiaccia: 0.3 * (1 - rampa(t, TOCCA, TOCCA + 0.6)) } };
    return { chi: "zara", x: lerp(S.da.x, QUI.x, u), y: lerp(TERRA, QUI.y, u) - Math.sin(Math.PI * u) * 150, posa: { ...corre, passo: passo + u * 6.3, coda: 0.6 } };
  }
  const s = salta(t, { ...S, carica: 0 });
  if (s.toccato < 0.7) {
    const p = posaSalto(s, YAW, passo);
    const k = rampa(s.toccato, 0.2, 0.7);
    return { chi: "zara", x: s.x, y: s.y, posa: { ...sta, ...p, testaYaw: 1.1, inPiedi: p.inPiedi, coda: lerp(p.coda!, sta.coda!, k), testaPitch: lerp(p.testaPitch!, sta.testaPitch!, k), orecchie: [lerp(p.orecchie![0], sta.orecchie![0], k), lerp(p.orecchie![1], sta.orecchie![1], k)] } };
  }
  return { chi: "zara", ...QUI, posa: sta };
}
const lui = (i: Istante): Attore => {
  const vede = rampa(i.t, TOCCA - 0.2, TOCCA + 0.7);
  const f = fermo(i.mondo, -1.05);
  return { chi: "rocco", x: 3610, y: 1290, posa: { ...f, testaYaw: lerp(-0.5, -1.2, vede), testaPitch: lerp(0, 0.12, vede), sorriso: 0.5 * vede, gx: -0.3 * vede, gy: 0.1 } };
};

/** In volo l'ombra si stacca e si fa leggera; sulla pietra torna stretta sotto di lei. */
const sotto = (u: number) => {
  const x = lerp(S.da.x, QUI.x, u);
  const sopraSasso = x > MASSO.x - MASSO.w * 0.4;
  return [{ x, y: sopraSasso ? sopra(MASSO, x) - 2 : TERRA + 8, a: 170, b: sopraSasso ? 20 : 26, forza: 0.6 - 0.35 * Math.sin(Math.PI * u) }];
};

export const scena = (nuova: boolean): Prova => ({
  durata: 7,
  regia: {
    luogo: "soglia_riva",
    mondoDa: 40,
    peso: true,
    inerzia: nuova,
    tagli: [{ fino: 99, primoPiano: false }],
    camera: (i) => respiro({ x: lerp(1640, 3000, rampa(i.t, 0.1, TOCCA + 0.3)), y: 985, z: lerp(0.8, 0.86, rampa(i.t, 1, TOCCA + 2)) }, i.mondo),
    luce: () => LUCI.giorno,
    meteo: () => ({ vento: 0.5, verso: 1 }),
    attori: (i) => [lui(i), { ...lei(i, nuova), appoggia: i.t < STACCO }],
    // sul masso non c'è erba che cede: l'ombra la mette la scena
    ombre: (i) => (i.t < STACCO ? [] : sotto(clamp((i.t - STACCO) / (TOCCA - STACCO)))),
    cose: () => [
      { tipo: "masso", piano: "dietro", dati: MASSO },
      { tipo: "canne", piano: "davanti", dati: { da: 1170, a: 2090, y: 1335, quante: 26, seme: 7, alte: 330 } },
    ],
  },
});
export const prova = scena(true);
