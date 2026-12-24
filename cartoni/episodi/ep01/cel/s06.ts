// s06 · La pietra tiepida (p.3): il freddo si prende tutto, la coda per ultima. Una pietra no.
import type { PosaZara } from "../../../cel/cast/zara/posa";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { quando } from "./incontro";
import { ombra, rumore, vita, zara } from "./zara_sola";
import { luceDi, rigira } from "./rigiro";

const DORME = { x: 1190, y: 1212 } as const;
/** Accanto alla pietra, dalla parte dei laghi. */
const ACCANTO = { x: 1300, y: 1206 } as const;
const ANNUSA = { x: 1290, y: 1200 } as const;
/** La tavola della macro sta dove serve: copre il luogo. */
const C = { x: 1500, y: 860 } as const;
/** La zampa si posa: 9,3 s nel copione, dentro la didascalia 9–13. */
const posa = (i: Istante) => rumore(i.battute[2], 0.3 / 4);

function lei(i: Istante): Attore[] {
  const { t } = i;
  const [freddo, tranne, , , bene] = i.battute;
  const n = i.taglio.n;
  if (n <= 1) {
    // accucciata; alla punta della coda un brivido, e un occhio che si apre
    const E = vita(i);
    const b = quando(freddo, "la punta");
    const brivido = rampa(t, b, b + 0.25) * (1 - rampa(t, b + 0.7, b + 1.1));
    const sveglia = rampa(t, freddo.a - 0.35, freddo.a + 0.25);
    const p: PosaZara = {
      dorme: 1 - 0.12 * sveglia,
      yaw: -0.25,
      testaYaw: -0.1 + 0.02 * brivido * Math.sin(t * 34),
      chiuso: 1 - 0.55 * sveglia,
      orecchie: [0.3 + 0.25 * brivido - 0.2 * sveglia, 0.3 - 0.2 * sveglia],
      resp: Math.sin(t * 1.5) * 1.9,
      testaRoll: E.testaRoll,
    };
    return [zara(DORME.x, DORME.y, p)];
  }
  if (n === 2) {
    // si è alzata: annusa la pietra, e resta lì col muso
    const giu = lerp(0.35, 1, rampa(t, i.taglio.da + 0.1, quando(tranne, "una pietra")));
    const E = vita(i);
    return [
      zara(ANNUSA.x, ANNUSA.y, {
        ...E, inPiedi: 1, yaw: 0.95, testaYaw: 0.85, collo: -0.8 * giu, testaPitch: 0.42 * giu + (giu > 0.95 ? Math.sin(t * 8) * 0.03 : 0), gx: 0.35, gy: 0.45 * giu, sorpresa: 0.35 * rampa(t, tranne.a, tranne.a + 0.3), orecchie: [0.1, 0.1],
      }),
    ];
  }
  if (n === 5) {
    // «non erano zampe»: si guarda la sua, poi torna a guardare i segni
    const E = vita(i, [21.6]);
    const sua = rampa(t, quando(bene, "Fatti da qualcosa") - 0.2, quando(bene, "Fatti da qualcosa") + 0.5) * (1 - rampa(t, bene.a - 0.1, bene.a + 0.5));
    return [
      zara(ACCANTO.x, ACCANTO.y, {
        ...E, yaw: 0.75, alza: 0.85 * sua, testaYaw: lerp(0.8, 0.5, sua), testaPitch: lerp(0.32, 0.36, sua), gx: lerp(0.45, 0.1, sua), gy: 0.4, collo: -0.25, testaRoll: 0.08 * sua, sorriso: 0.1, pup: 0.5, sorpresa: 0.2 * sua,
      }),
    ];
  }
  return [];
}

function cose(i: Istante): Cosa[] {
  const n = i.taglio.n;
  if (n !== 3 && n !== 4) return [];
  const K = posa(i);
  const t = i.q;
  const sole = rampa(t, K, i.battute[3].a);
  const macro: Cosa[] = [{ tipo: "pietra", piano: "dietro", dati: { ...C, brina: 0.85 - 0.45 * sole, vapore: 0.8 } }];
  // la zampa resta sul tiepido anche mentre guardiamo i segni
  const premi = rampa(t, K - 0.05, K + 0.5);
  macro.push({ tipo: "zampa", dati: { x: C.x - 430, y: C.y + 95, angolo: 0.55, alza: 1 - rampa(t, K - 0.75, K), preme: premi * (0.7 + 0.12 * Math.sin((t - K) * 1.6)) } });
  return macro;
}

export const regia: Regia = rigira({
  luogo: "soglia_conca",
  fondale: "albaFredda",
  cielo: 6,
  tagli: [
    { fino: 3.7 },
    { fino: 6.75, fuoco: "terra", primoPiano: false },
    { fino: 9.3, fuoco: "terra", primoPiano: false },
    { fino: 14.0, fuoco: "figure", primoPiano: false },
    { fino: 20.55, fuoco: "figure", primoPiano: false },
    { fino: 99, primoPiano: false },
  ],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1500, 855, 0.66], a: [1440, 890, 0.76], morbida: true },
        { da: [1190, 1090, 1.75], a: [1200, 1100, 1.95] },
        { da: [1450, 1040, 1.3], a: [1500, 1070, 1.45], morbida: true },
        { da: [C.x - 480, C.y + 160, 1.35], a: [C.x - 340, C.y + 70, 1.2], morbida: true },
        { da: [C.x - 150, C.y - 60, 1.5], a: [C.x + 240, C.y - 110, 1.72], morbida: true },
        { da: [1430, 1035, 1.22], a: [1410, 1015, 1.38], morbida: true },
      ]),
      i.mondo,
    ),
  // il sole viene su da dietro i monti: pochissimo per volta
  luce: (i) => luceDi("s06")(i),
  meteo: (i) => ({ vento: 0.12, nebbia: lerp(0.6, 0.15, rampa(i.t, 3, i.durata)) }),
  attori: lei,
  ombre: (i) => {
    const n = i.taglio.n;
    if (n <= 1) return ombra(DORME.x, DORME.y, 250, 0.4);
    return n === 2 ? ombra(ANNUSA.x, ANNUSA.y, 250, 0.4) : n === 5 ? ombra(ACCANTO.x, ACCANTO.y, 215, 0.45) : [];
  },
  cose,
}, [
  { chi: "zara", gesto: "annusa", su: "tranne" },
  { chi: "zara", gesto: "capisce", su: "non erano zampe", dopo: 0.2 },
]);
