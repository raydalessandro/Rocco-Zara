// s12 · CRACK (p.7): da vicino non era un masso. Un passo, il ramo esplode. «Scusa!»
import { POSE } from "../../../cel/cast/rocco/moto";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro, scossa } from "../../../cel/motore/camera";
import { clamp, lerp, rampa, scatto } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { CIELO, MONDO, RAMO, X_ROCCO, X_ZARA, ombreDeiDue, quando, rocco, roccoSta, zara, zaraSta } from "./incontro";
import { luceDi, rigira } from "./rigiro";

/** Il colpo nella colonna sonora sta al 18% della didascalia, che comincia 0,3 s prima della voce e finisce 0,3 s dopo. */
const crack = (i: Istante) => lerp(i.battute[1].da - 0.3, i.battute[1].a + 0.3, 0.18);
/** Prima del passo Rocco è mezzo metro più indietro. */
const xRocco = (i: Istante, t: number) => X_ROCCO + 24 * (1 - rampa(t, crack(i) - 0.75, crack(i) - 0.05));
/** Alle zampe lei gli è venuta sotto, a guardare: si bara tra uno stacco e l'altro, come sul set. */
const xZara = (i: Istante) => X_ZARA + (i.taglio.n === 1 ? 190 : 0);

function lui(i: Istante) {
  const { t } = i;
  const [b0, b1, scusa, disse] = i.battute;
  const K = crack(i);
  const E = roccoSta(i, [2.2, 6.1, 13.3, 17.2]);
  if (t < K) {
    // il corno: gira la testa perché lei non lo veda, e intanto la guarda con la coda dell'occhio
    const via = rampa(t, quando(b0, "e un corno") - 0.5, quando(b0, "e un corno") + 0.7) * (1 - 0.75 * rampa(t, b1.da - 0.5, b1.da + 0.3));
    E.testaYaw = lerp(E.testaYaw!, POSE.siGira.testaYaw, via);
    E.testaPitch = lerp(E.testaPitch!, POSE.siGira.testaPitch - 0.06, via);
    E.gx = lerp(-0.5, -0.8, via);
    E.pena = lerp(0.35, 0.85, via);
    E.sorriso = lerp(0.1, -0.2, via);
    E.collo = 18 * via;
    E.orecchie = [E.orecchie[0] + 0.45 * via, E.orecchie[1] + 0.35 * via];
    // il passo: la zampa su, un momento, e giù sul ramo
    const su = rampa(t, K - 0.85, K - 0.35) * (1 - clamp((t - (K - 0.16)) / 0.16) ** 2);
    E.zampaAlta = su * 1.5;
    E.avanti = 14 * su;
    return E;
  }
  if (i.taglio.n < 5) {
    // il sussulto; poi gli uccelli
    const su = rampa(t, K + 1.4, K + 2.0);
    const s = scatto(t, K, 0.6);
    E.pena = 1;
    E.orecchie = [E.orecchie[0] + lerp(0.8, 0.3, su) * s, E.orecchie[1] + lerp(0.8, 0.25, su) * s];
    E.pup = lerp(0.34, 0.46, su);
    E.testaPitch = lerp(0.2 * s, -0.12, su);
    E.gx = lerp(-0.2, -0.7, su);
    E.gy = lerp(0.6, -0.8, su);
    E.sorriso = -0.5;
    return E;
  }
  // «Scusa!»: al ramo, agli uccelli, e un po' anche a lei
  const ramo = rampa(t, scusa.da - 0.35, scusa.da - 0.05) * (1 - rampa(t, quando(disse, "agli uccelli") - 0.15, quando(disse, "agli uccelli") + 0.35));
  const su = rampa(t, quando(disse, "agli uccelli") - 0.15, quando(disse, "agli uccelli") + 0.35) * (1 - rampa(t, quando(disse, "e un po'") - 0.1, quando(disse, "e un po'") + 0.4));
  const a = rampa(t, quando(disse, "e un po'") - 0.1, quando(disse, "e un po'") + 0.5);
  E.testaPitch = 0.14 + 0.2 * ramo - 0.24 * su + 0.08 * a;
  E.testaYaw = -0.6 + 0.12 * ramo - 0.1 * su - 0.14 * a;
  E.testaRoll = -0.05 * ramo + 0.06 * a;
  E.gx = -0.1 - 0.35 * su - 0.5 * a;
  E.gy = 0.4 + 0.5 * ramo - 1.2 * su + 0.1 * a;
  E.pena = 1 - 0.3 * a;
  E.sorriso = -0.35 + 0.75 * a;
  E.orecchie = [E.orecchie[0] + 0.6 * ramo + 0.1 * su + 0.35 * a, E.orecchie[1] + 0.6 * ramo + 0.1 * su + 0.35 * a];
  return E;
}

function lei(i: Istante) {
  const { t } = i;
  const [b0, , scusa, disse] = i.battute;
  const K = crack(i);
  const E = zaraSta(i, [1.9, 6.9, 12.9, 17.6]);
  if (t < K) {
    // lo guarda da sotto in su; poi, alle zampe, gli occhi scendono: sono grandi quanto lei
    const zampe = rampa(t, quando(b0, "con le zampe") - 0.3, quando(b0, "con le zampe") + 0.4) * (1 - rampa(t, quando(b0, "e un corno"), quando(b0, "e un corno") + 0.5));
    E.testaPitch = lerp(-0.24, 0.2, zampe);
    E.gy = lerp(-0.6, 0.55, zampe);
    E.pup = 0.46 + 0.08 * zampe;
    E.orecchie = [0.18 + E.orecchie[0], 0.14 + E.orecchie[1]];
    E.sorpresa = 0.25 * zampe;
    if (i.taglio.n === 1) {
      // si è fatta sotto, bassa, col muso all'altezza delle unghie
      E.acquattata = 0.85;
      E.yaw = 1.0;
      E.testaYaw = 0.85;
      E.testaPitch = lerp(0.1, -0.18, rampa(i.taglio.u, 0.45, 0.85));
      E.gy = lerp(0.4, -0.6, rampa(i.taglio.u, 0.4, 0.7));
      E.collo = -0.1;
    }
    return E;
  }
  // tutta dritta di pelo; poi segue lo stormo; poi torna a lui
  const s = scatto(t, K, 0.5);
  const st = 1 - rampa(t, K + 2.4, K + 3.8);
  const segue = rampa(t, K + 1.5, K + 2.1) * (1 - rampa(t, scusa.da - 0.7, scusa.da - 0.2));
  const lui = rampa(t, disse.a - 0.9, disse.a);
  E.gonfia = 0.7 * st * s;
  E.sorpresa = st * s;
  E.schiaccia = 0.9 * st * s;
  E.coda = 1.5 * st * s;
  E.pup = lerp(0.46, 0.28, st);
  E.orecchie = [E.orecchie[0] + 0.8 * st * s, E.orecchie[1] + 0.8 * st * s];
  E.sorriso = -0.5 * st + 0.25 * lui;
  E.testaYaw = lerp(0.62, -0.25, segue);
  E.gx = lerp(0.45, -0.4, segue);
  E.gy = lerp(-0.4, -0.85, segue);
  E.testaPitch = lerp(-0.16, -0.32, segue);
  E.testaRoll = 0.06 * lui;
  return E;
}

export const regia: Regia = popola(rigira({
  luogo: "soglia",
  cielo: CIELO,
  mondoDa: MONDO,
  voluti: [{ da: 9.2, a: 9.5, perche: "il CRACK del ramo: la testa sobbalza" }],
  tagli: [
    { fino: 3.75 },
    { fino: 5.75, fuoco: "terra", primoPiano: false },
    { fino: 8.35, fuoco: "figure" },
    { fino: 10.5, fuoco: "terra", primoPiano: false },
    { fino: 14.1 },
    { fino: 99, fuoco: "figure" },
  ],
  camera: (i) =>
    respiro(
      scossa(
        perTaglio(i, [
          { da: [1520, 800, 0.8], a: [1520, 785, 0.87] },
          { da: [1570, 1060, 1.42], a: [1610, 1065, 1.5], morbida: true },
          { da: [1830, 625, 1.38], a: [1805, 610, 1.48] },
          { da: [1800, 1110, 1.6], a: [1800, 1105, 1.68] },
          { da: [1420, 740, 0.72], a: [1420, 720, 0.76] },
          { da: [1545, 690, 1.24], a: [1530, 675, 1.36], morbida: true },
        ]),
        i.t,
        crack(i),
        16,
      ),
      i.mondo,
    ),
  luce: luceDi("s12"),
  attori(i): Attore[] {
    const r = rocco(xRocco(i, i.t), lui(i));
    const z = zara(xZara(i), lei(i));
    return i.taglio.n === 2 || i.taglio.n === 3 ? [r] : [z, r];
  },
  ombre: (i) => ombreDeiDue(xRocco(i, i.q), xZara(i)),
  cose(i) {
    const u = i.q - crack(i);
    const cose = [
      { tipo: "ramo", dati: { u, ...RAMO } },
      { tipo: "schegge", dati: { u, ...RAMO } },
    ];
    return i.taglio.n < 4 ? cose : [{ tipo: "stormo", piano: "lontano" as const, p: 0.5, dati: { u: i.t - crack(i) - 0.3 } }, ...cose];
  },
}, [
  { chi: "zara", gesto: "sollievo", su: "agli uccelli", dopo: 0.3 },
  { chi: "rocco", gesto: "imbarazzo", su: "e un po'", dopo: 0.3, forza: 0.7 },
]), { senza: ["uccelli"] });
