// s20 · Una piccola luna per ogni segno (p.16): l'alba lavata, la zampa sulla pietra tiepida, l'acqua tonda nelle conche.
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { camTra, perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { dopoAttesa } from "../attese";
import { CONCA, att, ombre, roccoSta, zaraSta } from "./tempesta";
import { luceDi, rigira } from "./rigiro";

const LEI = 1290;
const LUI = 2130;
/** La tavola della pietra vista dall'alto. */
const TAVOLA = { x: 1600, y: 850 } as const;
const MACRO = 2;

/** La zampa si posa col suo rumore, a metà della prima frase. */
const posa = (i: Istante) => i.battute[0].da + 0.59;

function attori(i: Istante): Attore[] {
  if (i.taglio.n === MACRO) return [];
  const { t } = i;
  const [, pensa] = i.battute;
  const Z = zaraSta(i, [3.4]);
  const R = roccoSta(i, [1.7, 4.1]);
  const giu = rampa(t, posa(i) - 0.7, posa(i));
  const su = rampa(t, 0.5, 1.2) * (1 - giu);
  const sente = rampa(t, posa(i) + 0.3, posa(i) + 1.4);
  const occhi = rampa(t, pensa.da - 0.1, pensa.da + 0.7) * (1 - rampa(t, pensa.a - 0.1, pensa.a + 0.4));
  const vicino = i.taglio.n; // da vicino il muso è su: con la testa bassa gli occhi chiusi sembrano arrabbiati
  const z = att("zara", LEI, CONCA, {
    ...Z,
    inPiedi: 1,
    ampiezza: 0,
    yaw: vicino ? 0.8 : 0.95,
    testaYaw: vicino ? 0.5 : 0.8,
    testaPitch: vicino ? 0.1 : lerp(0.12, 0.3, giu),
    collo: vicino ? 0 : lerp(0, -0.35, giu),
    alza: 0.9 * su,
    gx: 0.4,
    gy: vicino ? 0.6 : 0.7,
    sorriso: 0.1 + 0.4 * sente,
    chiuso: Z.chiuso,
    pup: 0.62,
    coda: 0.25,
    bagnato: 0.5,
    orecchie: [Z.orecchie[0] + 0.12 * occhi, Z.orecchie[1] + 0.12 * occhi],
  });
  if (i.taglio.n) return [z];
  return [att("rocco", LUI, CONCA, { ...R, bagnato: 0.7, testaYaw: -0.8, testaPitch: 0.2, gx: -0.45, gy: 0.5, pena: 0, sorriso: 0.25 }), z];
}

function cose(i: Istante): Cosa[] {
  if (i.taglio.n !== MACRO) return [];
  return [{ tipo: "pietra", piano: "dietro", dati: { ...TAVOLA, acqua: 1, bagnata: 0.8, vapore: 0.5, brina: 0 } }];
}

export const regia: Regia = popola(rigira(dopoAttesa("s20", {
  luogo: "soglia_conca",
  fondale: "albaLavata",
  cielo: 6,
  mondoDa: 300,
  tagli: [{ fino: 4.65 }, { fino: 7.35, fuoco: "figure" }, { fino: 99, fuoco: "figure", primoPiano: false }],
  camera(i) {
    if (i.taglio.n === MACRO) return camTra([TAVOLA.x - 200, TAVOLA.y - 60, 1.0], [TAVOLA.x + 130, TAVOLA.y - 100, 1.75], i.taglio.u, true);
    return respiro(
      perTaglio(i, [
        { da: [1690, 850, 0.72], a: [1650, 870, 0.8], morbida: true },
        { da: [1330, 890, 1.55], a: [1340, 890, 1.68], morbida: true },
      ]),
      i.mondo,
    );
  },
  luce: luceDi("s20"),
  meteo: () => ({ vento: 0.12, nebbia: 0.3, luccichii: 0.6 }),
  attori,
  cose,
  ombre: (i) => (i.taglio.n === MACRO ? [] : ombre(LUI, CONCA, LEI)),
}), [
  { chi: "zara", gesto: "tenerezza", su: "Si lascia", dopo: 0.3 },
]), { quanto: 0.5 });
