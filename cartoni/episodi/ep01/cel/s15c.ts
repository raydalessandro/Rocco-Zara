// s15c · Quando vuoi (p.12): una sera quasi glielo disse. Lei parte e si ferma; lui non spinge.
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { LUCI, mescolaLuce } from "../../../cel/motore/luci";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { popola } from "../../../cel/vita";
import { MONDO, TERRA, X_ROCCO, ombreDeiDue, rocco, roccoSta, zara, zaraSta } from "./incontro";
import { rigira } from "./rigiro";

const X = X_ROCCO - 42;
/** Seduta accanto a lui, un po' più avanti: così si possono guardare in faccia. */
const LEI = 1190;

function lui(i: Istante): Attore {
  const [, fratello, , vuoi] = i.battute;
  const E = roccoSta(i, [2.6, 8.3, 12.6]);
  // guarda il lago; la sente e si volta piano; la guarda in faccia
  const sente = rampa(i.t, fratello.da + 0.2, fratello.a + 0.5);
  const guarda = rampa(i.t, vuoi.da - 1.5, vuoi.da - 0.4);
  const torna = rampa(i.t, vuoi.a + 1.1, vuoi.a + 2.3);
  return rocco(X, {
    ...E,
    testaYaw: lerp(lerp(-1.1, -0.95, sente), -0.72, guarda) - 0.35 * torna,
    testaPitch: lerp(0.02, 0.2, guarda) - 0.14 * torna,
    gx: lerp(-0.4, -0.5, guarda),
    gy: lerp(0, 0.6, guarda) - 0.5 * torna,
    pena: 0.12,
    sorriso: 0.2 + 0.25 * guarda,
    orecchie: [E.orecchie[0] + 0.05, E.orecchie[1] + 0.05],
    collo: 6 * guarda,
  });
}

function lei(i: Istante): Attore {
  const [, fratello, ferma, vuoi] = i.battute;
  const E = zaraSta(i, [2.3]);
  // prende fiato, si alza un poco: parte
  const parte = rampa(i.t, fratello.da - 0.9, fratello.da - 0.1);
  // e si ferma: il muso cala, gli occhi vanno all'involto
  const giu = rampa(i.t, fratello.a + 0.05, ferma.a + 0.2);
  // lui risponde: lo guarda un attimo, poi a sud, dove il lago finisce
  const su = rampa(i.t, vuoi.da - 0.1, vuoi.da + 0.5);
  const sud = rampa(i.t, vuoi.a + 0.7, vuoi.a + 1.9);
  const g = giu * (1 - su);
  const verso = parte * (1 - giu) + su * (1 - sud);
  return zara(
    LEI,
    {
      ...E,
      yaw: -0.45,
      testaYaw: lerp(-0.7, 0.45, verso) + 0.35 * g - 0.25 * sud,
      testaPitch: lerp(-0.03, -0.24, verso) + 0.26 * g + 0.02 * sud,
      gx: lerp(-0.4, 0.4, verso) - 0.1 * g,
      gy: lerp(-0.05, -0.55, verso) + 0.75 * g,
      collo: 0.35 * parte * (1 - giu) - 0.15 * g,
      resp: Math.sin(i.mondo * 2.2) + 0.9 * parte * (1 - giu),
      sorriso: -0.08 * g + 0.12 * su * (1 - sud),
      orecchie: [E.orecchie[0] + 0.55 * g + 0.15 * sud, E.orecchie[1] + 0.55 * g + 0.15 * sud],
      chiuso: E.chiuso,
      pup: 0.6,
    },
    { y: TERRA + 22, bordo: 0.6 },
  );
}

export const regia: Regia = popola(rigira({
  luogo: "soglia",
  cielo: 0,
  fondale: "tramonto",
  mondoDa: MONDO + 90,
  tagli: [{ fino: 4.2 }, { fino: 8.9, fuoco: "figure" }, { fino: 12, fuoco: "figure" }, { fino: 99 }],
  camera: (i) =>
    respiro(
      perTaglio(i, [
        { da: [1480, 800, 0.72], a: [1480, 820, 0.8], morbida: true },
        { da: [1220, 900, 1.6], a: [1210, 885, 1.78], morbida: true },
        { da: [1500, 770, 1.08], a: [1490, 780, 1.16], morbida: true },
        { da: [1440, 830, 0.84], a: [1380, 760, 0.7], morbida: true },
      ]),
      i.mondo,
    ),
  // il tramonto che cede: più basso e più freddo di quello di s14
  luce: (i) => mescolaLuce(LUCI.tramonto, LUCI.notteTempesta, lerp(0.22, 0.42, rampa(i.t, 0, i.durata))),
  meteo: () => ({ vento: 0.12, nebbia: 0.25, luccichii: 0.5 }),
  attori: (i) => (i.taglio.n === 1 ? [lei(i)] : [lui(i), lei(i)]),
  ombre: () => ombreDeiDue(X, LEI, 1),
}, [
  { chi: "zara", gesto: "malinconia", su: "e si fermò" },
  { chi: "rocco", gesto: "tenerezza", su: "Quando vuoi", dopo: -0.5 },
]), { quanto: 0.4 });
