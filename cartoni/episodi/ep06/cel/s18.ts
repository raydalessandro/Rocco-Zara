// s18 · Merce vera (p.11): una fila di merce, dritta e ferma. Il giurato la passa; noi no. I baffi stanno al centro.
import { FALCATA_GIURATO } from "../../../cel/cast/giurato";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import type { Attore, Cosa, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { alla, capriolo, detta, luceDi, sacco, sorcio, va } from "./comune";

const X = 5560;
const Y = 1380;
const ALTRI = [-520, -350, -180, 190, 360, 530];
function attori(i: Istante): Attore[] {
  const { t } = i;
  const vivo = detta(i, "Questo è vivo");
  const uno = va(t, 0.6, 5.8, 1440);
  const torna = va(t, 7.2, 2.6, 390);
  const verso = lerp(1, -1, rampa(t, 6.5, 7.2));
  const m = t < 6.8 ? uno : torna;
  const china = rampa(t, 9.8, 10.8) * (1 - 0.4 * rampa(t, vivo.a, vivo.a + 0.8));
  const parla = detta(i, "Un professionista");
  const apre = rampa(t, parla.da - 0.35, parla.da);
  const patto = detta(i, "Facciamo un patto");
  const zitto = rampa(t, parla.a, parla.a + 0.3) * (1 - rampa(t, patto.da - 0.3, patto.da));
  return [
    capriolo(i, X - 820 + uno.d - torna.d, 1290, { seme: 2, yaw: 1.2 * verso, testaYaw: lerp(1.1 * verso, -0.55, china), testaPitch: 0.1 + 0.32 * china, collo: -0.5 * china, passo: (m.d / Math.sin(1.2) / FALCATA_GIURATO) * Math.PI * 2 + 0.001, ampiezza: m.vivo }),
    sorcio(i, X, Y, { cosa: 1 - 0.75 * apre, corda: 1 - apre, trema: rampa(t, 8.2, 8.6) * (1 - rampa(t, 11.2, 11.4)), resp: apre * Math.sin(i.mondo * 2), yaw: 0.2, testaYaw: lerp(0.1, 0.35, apre), testaPitch: lerp(0, -0.12, apre), testaRoll: 0.08 * apre, orecchie: [0, 0], sorriso: 0.35 * rampa(t, patto.da, patto.da + 0.6) - 0.2 * zitto, gx: 0.4 * apre, gy: -0.5 * apre }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "orlo_mercato",
    ...luceDi("s18"),
    cielo: 2,
    mondoDa: 370,
    peso: true,
    terreno: true,
    // a 7,2 non si vede nessuno stacco (stessa camera): `terreno` decide le orme taglio per taglio, e qui il giurato torna indietro
    tagli: [{ fino: 7.2, primoPiano: false }, { fino: 10.4, primoPiano: false }, { fino: 12.9, fuoco: "figure", primoPiano: false }, { fino: 99, fuoco: "figure", primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [{ da: [X, 1070, 1.25], a: [X, 1070, 1.25] }, { da: [X, 1070, 1.25], a: [X, 1070, 1.25] }, { da: [X + 60, 1130, 1.6], a: [X + 60, 1130, 1.6] }, { da: [X, 1290, 2.6], a: [X, 1285, 2.95], morbida: true }]), i.mondo),
    meteo: () => ({ vento: 0.12 }),
    attori,
    cose: (): Cosa[] => ALTRI.map((dx, k) => sacco(X + dx, Y + (k % 2) * 4, { scala: 0.5 + (k % 3) * 0.04 })),
  },
  { vita: { sorcio: 0 } },
));
