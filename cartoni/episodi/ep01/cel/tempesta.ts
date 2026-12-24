// Quello che le scene della tempesta e della partenza (s16–s26) hanno in comune: le luci, dove
// stanno i due, come si riparano. Il sud, cioè l'Aperto e la tempesta, è sempre a destra.

import { ombraSotto } from "../../../cel/cast/rocco/moto";
import type { PosaRocco } from "../../../cel/cast/rocco/posa";
import type { PosaZara } from "../../../cel/cast/zara/posa";
import { conLampo, lampo } from "../../../cel/luoghi/soglia/comune/tempesta";
import type { Attore, Istante, Luce, OmbraATerra } from "../../../cel/motore/contratti";
import { LUCI } from "../../../cel/motore/luci";
import { ondeggia } from "../../../cel/motore/numeri";
import { ciglia, ombraZara, roccoSta, zaraSta } from "./incontro";

// Il vento sta fermo dentro ogni taglio e cambia sugli stacchi: `vento` moltiplica il tempo dell'erba, e una
// rampa la farebbe sfarfallare.

/** La notte di tempesta tenuta leggibile su un telefono: blu, ma più chiara di `LUCI.notteTempesta`. */
export const NOTTE: Luce = {
  ...LUCI.notteTempesta,
  ombra: "#b6c0e4",
  filo: { colore: "#d3e0ff", forza: 0.9 },
  tinta: { alto: "#7085b8", mezzo: "#9fb0d8", basso: "#8596bd", forza: 0.72 },
};

/** Il lampo arriva un attimo prima del tuono. Uno per volta, morbido. */
export const lampoPrima = (t: number, tuono: number, forza = 0.8): number => lampo(t, tuono - 0.3) * forza;
export const nottePiu = (k: number): Luce => conLampo(NOTTE, k);

// ---- nella conca, sotto l'acqua
export const CONCA = 1190;
/** Rocco di traverso al vento, che viene da destra; Zara sottovento, sotto il bordo di roccia: lui chiude l'apertura. */
export const PIANTATO = 1760;
export const RIPARATA = 960;

/** Rocco piantato: la testa bassa, le orecchie indietro, il fiato lento. */
export const roccoRipara = (i: Istante, forza = 1): PosaRocco & { orecchie: [number, number]; chiuso: number } => {
  const raffica = forza * (0.75 + 0.25 * ondeggia(i.mondo * 1.6, 3));
  return {
    yaw: -1.1,
    testaYaw: -1.0,
    testaPitch: 0.22,
    pianta: 1,
    vento: -raffica,
    spinta: 0.25 * forza + 0.4 * raffica,
    bagnato: 0.15, // di più, il lucido sulla schiena sembra un vetro sopra la testa di Zara
    resp: Math.sin(i.mondo * 1.5),
    sorriso: 0,
    pup: 0.55,
    gx: -0.3,
    gy: 0.35,
    chiuso: 0.2 * forza,
    bocca: i.bocca("rocco"),
    orecchie: [0.6 * forza + 0.07 * ondeggia(i.mondo * 5, 1), 0.6 * forza + 0.07 * ondeggia(i.mondo * 5, 4)],
  };
};

/** Zara al riparo: seduta stretta, le orecchie un po' basse. */
export const zaraRiparata = (i: Istante, istanti: readonly number[] = []): PosaZara & { orecchie: [number, number]; chiuso: number } => ({
  ...zaraSta(i, istanti),
  yaw: 0.35,
  testaYaw: 0.4,
  testaPitch: 0,
  gx: -0.2,
  gy: 0,
  bagnato: 0.3,
  schiaccia: 0.15,
  pup: 0.62,
  orecchie: [0.45 + ondeggia(i.mondo, 3) * 0.07, 0.45 + ondeggia(i.mondo * 1.1, 9) * 0.07],
});

export const ombreRiparo = (): OmbraATerra[] => [...ombraSotto(PIANTATO, CONCA, -1.1), ...ombraZara(RIPARATA, CONCA + 6, 190)];

// ---- la mattina sulla riva, sotto il ramo della gazza
export const RIVA_Y = 1262;
export const Z_RIVA = 2690;
export const R_RIVA = 3450;
/** Le zampe dietro di Rocco stanno tra le canne del bordo: l'ombra delle zampe cadrebbe sulle canne. */
export const TRA_LE_CANNE: Partial<Attore> = { appoggia: false };

// ---- attorno alla pietra, nella luce piena
export const Z_PIETRA = 1210;
export const R_PIETRA = 2010;

export const att = (chi: "rocco" | "zara", x: number, y: number, posa: PosaRocco | PosaZara, altro: Partial<Attore> = {}): Attore => ({ chi, x, y, posa, bordo: 0.9, ...altro });
export const ombre = (xr: number, yr: number, xz: number, yz = yr, yaw = -0.85): OmbraATerra[] => [...ombraSotto(xr, yr, yaw), ...ombraZara(xz, yz)];
export { ciglia, roccoSta, zaraSta };
