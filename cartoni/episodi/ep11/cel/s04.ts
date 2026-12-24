// s04 · La corte assisteva (p.4): il mercato in ombra, la loggia al sole. Bisce ferme; una sola si muove. Sotto, i varchi si chiudono.
import { fondaleFilm } from "../../../film/colori";
import { LOGGIA, PALO, TERRA } from "../../../cel/luoghi/anguicorte_mercato_grande";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { artiglio, bissa, bue, bufalo, corte, limone, mastino, mercante, mulo, va } from "./comune";
import { tempi } from "./tempi";

const T = tempi("ep11", "s04");
const VICINO = T.quando("ferme come");
const UNA = T.quando("Tutte tranne una") - 0.25;
const SOTTO = T.quando("La corte assisteva") - 0.3;
const MUOVE = T.quando("Bissa");
export const POSTI = [2340, 2600, 2850, 3700, 3950, 4200] as const;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  // avanti e indietro sul bordo: misura
  const giro = 2.6;
  const k = Math.max(0, Math.floor((t - MUOVE) / giro));
  const verso = k % 2 ? -1 : 1;
  const m = va(t - MUOVE - k * giro, 0, giro * 0.9, 390);
  const x = 3090 + (verso > 0 ? m.d : 390 - m.d) * (t < MUOVE ? 0 : 1);
  const striscia = t < MUOVE ? 0.4 : 0.5 + 0.5 * m.vivo;
  const lei = bissa(i, x, LOGGIA.piano, { yaw: 1.2 * verso, testaYaw: 1.2 * verso - 0.7 * verso * (1 - m.vivo), striscia, alzata: 0.75, onda: (verso * m.d) / 60, rabbia: 0.15 });
  const altre = corte(i, LOGGIA.piano, POSTI);
  if (n === 1 || n === 2) return [...altre, lei];
  const zitti = rampa(t, SOTTO + 0.4, SOTTO + 1.6);
  return [
    ...altre, lei,
    artiglio(i, PALO.x, PALO.cima, { testaYaw: -0.6 }),
    mastino(i, 2070, 1250, { seme: 2, ritta: 1, yaw: 0.6, testaYaw: 0.5 }),
    bue(i, 2800, 1300, { seme: 2, yaw: 1.1, testaYaw: lerp(1, 0.4, zitti), testaPitch: -0.12 * zitti }),
    bufalo(i, 3480, 1310, { seme: 2, yaw: -1, testaYaw: lerp(-1, -0.5, zitti), testaPitch: -0.12 * zitti }),
    mulo(i, 4080, TERRA, { seme: 2, basto: 3, yaw: -1, testaYaw: lerp(-1, -0.4, zitti) }),
    mercante(i, 4700, TERRA + 10, { yaw: -1, testaYaw: -0.7 }),
    mastino(i, 1930, 1400, { seme: 1, yaw: 1.1, testaYaw: 0.9 }),
  ];
}
export const regia: Regia = recita(
  {
    luogo: "anguicorte_mercato_grande",
    fondale: fondaleFilm("ep11", "s04"),
    cielo: 3,
    mondoDa: 456,
    peso: true,
    terreno: true,
    tagli: [{ fino: VICINO, primoPiano: false }, { fino: UNA, primoPiano: false, sfuma: 0.8 }, { fino: SOTTO, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [3500, 890, 0.62], a: [3500, 890, 0.62] },
      { da: [2620, 540, 1.7], a: [2760, 540, 1.7], morbida: true },
      { da: [3270, 520, 1.5], a: [3270, 530, 1.6], morbida: true },
      { da: [2480, 900, 0.61], a: [2330, 900, 0.61], morbida: true },
    ]), i.mondo),
    luce: (i) => limone("s04", i.t / i.durata),
    meteo: (i) => ({ vento: 0.12, piena: rampa(i.t, SOTTO + 0.5, SOTTO + 3) }),
    attori,
  },
  { vita: { biscia: 0.2, bissa: 0.8 } },
);
