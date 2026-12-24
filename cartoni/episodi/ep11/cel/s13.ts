// s13 · Il mio ordine (p.12): Bissa piomba in mezzo coi suoi mastini. Il falco in alto, lei a terra. Tutte le teste girate verso di loro. Tutte.
import { fondaleFilm } from "../../../film/colori";
import { PALO, TERRA } from "../../../cel/luoghi/anguicorte_mercato_grande";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { lerp, rampa } from "../../../cel/motore/numeri";
import { recita } from "../../../cel/recitazione";
import { popola } from "../../../cel/vita";
import { artiglio, bissa, bue, bufalo, cammino, corte, limone, mastino, mercante, mulo, va } from "./comune";
import { POSTI } from "./s04";
import { tempi } from "./tempi";

const T = tempi("ep11", "s13");
const LARGA = T.fine("ADESSO") + 0.35;
const FALCO = T.quando("Per ordine") - 0.4;
const TUTTE = T.quando("Il mio ordine") - 0.2;
const LEI = 4020;

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  const s = va(t, -0.6, 1.7, 1000);
  const corsa = cammino("mastino", t, -0.7, 2.1, 1150);
  const dopo = rampa(t, TUTTE + 0.3, TUTTE + 0.7);
  const verso = (x: number, k: number) => lerp(x < LEI ? 1.1 : -1.1, x < LEI ? 0.75 : -0.75, rampa(t, LARGA + 0.2 * k, LARGA + 0.5 + 0.2 * k));
  const bestia = (x: number, k: number) => ({ yaw: x < LEI ? 0.95 : -0.95, testaYaw: verso(x, k), testaPitch: 0.02 });
  const scatta = rampa(t, FALCO + 0.15, FALCO + 0.65);
  const falco = artiglio(i, PALO.x, PALO.cima, { yaw: -0.8, testaYaw: -0.85, testaPitch: 0.3, ali: lerp(0.44, 0.95, scatta), colpo: lerp(-0.6, 0.4, scatta), giu: 0.2 * scatta, chiuso: 0, rabbia: 0.6, orecchie: undefined });
  if (n === 2) return [falco];
  const lei = bissa(i, LEI - 1000 + s.d, TERRA + 40, {
    yaw: 1.1, testaYaw: lerp(0.35, 0.95, rampa(t, LARGA, LARGA + 0.5)), testaPitch: -0.28 * rampa(t, LARGA, LARGA + 0.4), striscia: Math.max(0.25, s.vivo), alzata: lerp(0.8, 1, dopo), onda: s.d / 60, rabbia: 0.75, coda: 0.4,
  }, { scala: 1.35 });
  return [
    ...(n === 0 ? [] : corte(i, 660, POSTI, { chiuso: 0.1 }).map((a, k) => ({ ...a, posa: { ...a.posa, testaYaw: a.x < LEI ? 0.9 : -0.6, testaPitch: 0.2 + 0.01 * k } }))),
    ...(n === 0 ? [] : [
      bue(i, 2640, 1290, { seme: 2, ...bestia(2640, 1) }),
      bufalo(i, 5760, 1290, { seme: 2, ...bestia(5760, 2) }),
      mulo(i, 3120, TERRA + 80, { seme: 2, basto: 3, ...bestia(3120, 0) }),
      mercante(i, 5330, TERRA + 70, { ...bestia(5330, 1) }),
    ]),
    falco,
    mastino(i, 3560 - 1150 + corsa.dx, 1290, { seme: 1, yaw: 1.15, testaYaw: 1, ...corsa.posa, rabbia: 0.3 }),
    lei,
    mastino(i, 3360 - 1150 + corsa.dx, 1450, { seme: 2, yaw: 1.15, testaYaw: 1.05, ...corsa.posa, rabbia: 0.3 }),
  ];
}
export const regia: Regia = popola(recita(
  {
    luogo: "anguicorte_mercato_grande",
    fondale: fondaleFilm("ep11", "s13"),
    cielo: 3,
    mondoDa: 600,
    peso: true,
    terreno: true,
    tagli: [{ fino: LARGA, primoPiano: false }, { fino: FALCO, primoPiano: false }, { fino: TUTTE, primoPiano: false }, { fino: 99, primoPiano: false }],
    camera: (i) => respiro(perTaglio(i, [
      { da: [LEI - 60, TERRA - 190, 1.5], a: [LEI, TERRA - 190, 1.6], morbida: true },
      { da: [4080, 890, 0.7], a: [4080, 890, 0.7] },
      { da: [PALO.x - 60, 440, 1.6], a: [PALO.x - 60, 440, 1.65] },
      { da: [4060, 890, 0.64], a: [4060, 890, 0.64] },
    ]), i.mondo),
    luce: (i) => limone("s13", i.t / i.durata),
    meteo: () => ({ vento: 0.12, piena: 1 }),
    attori,
  },
  { vita: { biscia: 0.2 } },
));
