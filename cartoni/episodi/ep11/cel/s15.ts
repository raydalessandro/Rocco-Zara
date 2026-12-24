// s15 · Scusa (p.13): passano. Bissa di qua, il falco di là, e in alto la corte. Dal buio, Aspide li guarda. Il mulo è già sul carico dopo.
import { fondaleFilm, luceFilm } from "../../../film/colori";
import { cammina } from "../../../cel/cast/rocco/moto";
import { quadro } from "../../../cel/inquadrature";
import { PALO, TERRA } from "../../../cel/luoghi/anguicorte_varco";
import { TERRA as SULLA_VIA } from "../../../cel/luoghi/anguicorte";
import type { Attore, Istante, Regia } from "../../../cel/motore/contratti";
import { perTaglio, respiro } from "../../../cel/motore/camera";
import { recita } from "../../../cel/recitazione";
import { alPasso, artiglio, bissa, bue, cammino, limone, mastino, mercante, mulo, rocco, va, vaETorna, zara } from "./comune";
import { type Lista, VICINO, lei, scaglie } from "./scaglie";
import { tempi } from "./tempi";

const T = tempi("ep11", "s15");
const SCUSA = T.quando("Scusa") - 0.75;
const DOPO = T.quando("Il mulo contava") - 0.15;
const BUIO = T.fine("il carico dopo") + 0.15;
const VIA = T.quando("E i due carichi") - 0.5;
const L: Lista = { incide: -9, finito: -8, posa: -7, prima: 0 };
const PASSA = { da: -1, durata: SCUSA + 1.6, passi: 8, yaw: -1.15 };
const SUD = { da: VIA - 1.2, durata: T.durata - VIA + 3, passi: 16, yaw: 1.3 };

function attori(i: Istante): Attore[] {
  const { t } = i;
  const n = i.taglio.n;
  if (n === 0) {
    const r = cammina(t, PASSA);
    const z = va(t, -1, SCUSA + 1.4, 430);
    const m = Math.sin(t * 5);
    return [
      artiglio(i, PALO.x, PALO.cima, { yaw: -0.9, testaYaw: -0.95, testaPitch: 0.25, ali: 0.75 + 0.15 * m, colpo: 0.3 * m, rabbia: 0.7, bocca: Math.max(0, Math.sin(t * 11)) * 0.7 }),
      mastino(i, 2030, 1255, { seme: 1, yaw: 1.1, testaYaw: 1.1, testaPitch: -0.12, rabbia: 0.4 }),
      bissa(i, 2400, 1262, { yaw: 1.05, testaYaw: 1, testaPitch: -0.38, alzata: 1, rabbia: 0.8, coda: 0.5, bocca: Math.max(0, Math.sin(t * 9 + 2)) * 0.8 }, { scala: 1.7 }),
      rocco(i, 4000 + r.dx, TERRA + 30 + r.dy, { ...r.posa, testaYaw: -1.1, testaPitch: 0.42 + (r.posa.testaPitch ?? 0), collo: 45, chiuso: 0.15, orecchie: [0.55, 0.55], pena: 0.6, sorriso: -0.2 }, { scala: r.scala }),
      zara(i, 3260 - z.d, TERRA + 100, { ...alPasso(z, -1.15), acquattata: 0.25, collo: -0.25, orecchie: [0.45, 0.45], sorriso: -0.15 }),
    ];
  }
  if (n === 1 || n === 2) {
    // le orecchie lo sentono. Il muso resta sul registro
    const sente = vaETorna(t, T.quando("Scusa") + 0.2, T.quando("Scusa") + 0.5, T.fine("Scusa") + 1, T.fine("Scusa") + 1.8);
    const conta = n === 2 ? 0.5 + 0.5 * Math.sin((t - DOPO) * 2.6) : 0;
    const p = cammina(t, { da: DOPO - 0.4, durata: 2.4, passi: 4, yaw: -1.2 });
    const b = cammino("bue", t, DOPO - 0.5, 1.8, -420);
    return [
      mulo(i, 1560, 1310, { yaw: 1.05, testaYaw: 0.9 + 0.12 * conta, testaPitch: 0.36 - 0.12 * conta, gy: 0.65, triste: 0.5 * sente, orecchie: [0.15 - 0.35 * sente, 0.15] }),
      ...(n === 2 ? [bue(i, 3060 + b.dx, 1330, { seme: 1, yaw: -1.15, testaYaw: -1.1, testaPitch: 0.2, ...b.posa })] : []),
      ...(n === 1 ? [rocco(i, 2620 + p.dx, TERRA + 40 + p.dy, { ...p.posa, yaw: -0.95, testaYaw: -1.05, testaPitch: 0.3 + (p.posa.testaPitch ?? 0), collo: 30, gx: -0.3, gy: 0.15, pena: 0.85, sorriso: -0.1, orecchie: [0.4, 0.4] })] : []),
    ];
  }
  if (n === 3) return [lei(i, L)];
  const r = cammina(t, SUD);
  const strada = cammina(99, SUD).dx;
  const m = cammino("mercante", t, SUD.da, SUD.durata, strada);
  const z = va(t, SUD.da, SUD.durata, strada);
  return [
    mercante(i, 3130 + m.dx, SULLA_VIA - 20, { yaw: 1.25, testaYaw: 1.2, ...m.posa }),
    rocco(i, 1900 + r.dx, SULLA_VIA + r.dy, { ...r.posa, testaYaw: 1.15, testaPitch: 0.22 + (r.posa.testaPitch ?? 0), collo: 15, pena: 0.35, sorriso: 0, orecchie: [0.2, 0.2] }, { scala: r.scala }),
    zara(i, 2560 + z.d, SULLA_VIA + 70, { ...alPasso(z, 1.25), orecchie: [0.15, 0.15] }),
  ];
}
const Q = quadro("intesa", [{ x: 1870, y: 1310 - 460, h: 260 }, { x: 2380, y: TERRA - 570, h: 430 }], { tra: 0.34 });
export const regia: Regia = recita(
  {
    luogo: "anguicorte_varco",
    fondale: fondaleFilm("ep11", "s15"),
    cielo: 3,
    mondoDa: 626,
    peso: true,
    terreno: true,
    tagli: [
      { fino: SCUSA, primoPiano: false },
      { fino: DOPO, fuoco: "figure", primoPiano: false },
      { fino: BUIO, primoPiano: false },
      { fino: VIA, primoPiano: false, luogo: "anguicorte_ombra", fondale: fondaleFilm("ep11", "s06") },
      { fino: 99, primoPiano: false, luogo: "anguicorte", sfuma: 1 },
    ],
    camera: (i) => respiro(perTaglio(i, [
      { da: [3180, 900, 0.72], a: [3090, 900, 0.74], morbida: true },
      Q,
      { da: [2150, 900, 0.95], a: [2150, 900, 0.95] },
      { da: VICINO, a: VICINO },
      { da: [2850, 900, 0.62], a: [3150, 900, 0.62], morbida: true },
    ]), i.mondo),
    luce: (i) => (i.taglio.n === 3 ? luceFilm("ep11", "s06", 0) : limone("s15", i.t / i.durata)),
    meteo: () => ({ vento: 0.15, piena: 0.66 }),
    attori,
    cose: (i) => (i.taglio.n === 3 ? scaglie(i, L) : []),
  },
  { gesti: [{ chi: "rocco", gesto: "imbarazzo", su: "Scusa", dopo: 0.1, forza: 0.7 }], vita: { mulo: 0.4, aspide: 0.2 } },
);
